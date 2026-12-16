// Fans of Pop · CARRERA DE GLOBOS (aplicación; tarea 125, ADR 309): guarda la carrera en SAVE.carrera, la avanza al ganar un nivel, empieza
// la siguiente al recoger y cobra el premio con el tope del día. Aquí entran el reloj (el día), el azar y SAVE; las reglas son de
// carrera-reglas.js y los empleados del CEO, de carrera-rivales.js. Sin servidor: los rivales son siempre empleados del CEO (la 586 trae gente).
// Abierta para todos (web, alfa y app) desde el nivel NIVEL ganado.
// SAVE.carrera: { estado, rivales, tope, fin: { puesto, premio } al acabar, ultimos: lo que pasó en la última vuelta, visto: { puesto, puntos } (para animar la subida de tu globo) }.
'use strict';
const PP_CARRERA_JUEGO = (() => {
  const R = PP_CARRERA, RIV = PP_CARRERA_RIVALES;
  const NIVEL = 12;   // se abre al ganar el nivel 12 (la Feria del finde se abre en el 11)
  const pad = n => String(n).padStart(2, '0');
  const hoy = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const abierta = () => !!PP_P && PP_P.nivel >= NIVEL;

  // una carrera nueva con 9 empleados del CEO al azar
  function empieza(numero) {
    const rivales = RIV.elige(Math.random);
    const r = R.nueva(numero, rivales.map(x => x.id));
    return { estado: r.estado, rivales, fin: null, ultimos: [], visto: null };
  }
  // los rivales guardados si son uno por cada id de la carrera, con su ritmo; si no, null
  const rivalesDe = (lista, ids) => (Array.isArray(lista) && lista.length === ids.length
    && ids.every(id => lista.some(x => x && x.id === id && typeof x.ritmo === 'number')) ? lista : null);
  // la carrera guardada, válida; si falta o está rota, una nueva (conserva el tope del día)
  function alDia() {
    const C = SAVE.carrera || {};
    const estado = R.normaliza(C.estado);
    const rivales = estado && rivalesDe(C.rivales, estado.ids);
    const tope = R.normalizaTope(C.tope);
    if (estado && rivales) SAVE.carrera = { ...C, estado, rivales, tope };
    else { SAVE.carrera = { ...empieza(1), tope }; ppGuarda(); }
    return SAVE.carrera;
  }
  // el final de la carrera: tu puesto y el premio ganado (si llegaste entre los 5); el tope del día se mira al recoger
  function cierra(C) {
    const puesto = R.puestoFinal(C.estado);
    C.fin = { puesto, premio: puesto ? R.premio(puesto, Math.random) : null };
  }
  // el final tal como se enseña hoy: `tope` si hay premio pero hoy ya no quedan, y entonces sin premio
  function fin() {
    const F = alDia().fin;
    if (!F) return null;
    const tope = !!F.premio && !R.puedeCobrar(SAVE.carrera.tope, hoy());
    return { puesto: F.puesto, premio: tope ? null : F.premio, tope };
  }
  // tras ganar un nivel (js/comun/partida/partida.js): cuenta si la carrera está abierta. Devuelve { pasos, puesto, llego },
  // { pendiente: true } si la carrera ya acabó y falta recoger (la victoria lo recuerda) o null
  function gana(d) {
    if (!abierta() || !d) return null;
    const C = alDia();
    if (C.fin) return { pendiente: true };
    const r = R.anota(C.estado, ppPrefijo(d.dif) + d.g, !!(d.jefe || d.dificil || d.dif));
    if (!r.ok) return null;
    const v = RIV.vuelta(r.estado, C.rivales, Math.random);
    C.estado = v.ok ? v.estado : r.estado;
    C.ultimos = v.ok ? v.sucesos.filter(s => s.pasos || s.excusa !== null || s.llego) : [];
    if (R.terminada(C.estado)) cierra(C);
    ppGuarda();
    return { pasos: r.pasos, puesto: R.clasificacion(C.estado).find(x => x.id === 'tu').puesto, llego: r.llego };
  }
  // ¿este nivel contaría para la carrera en marcha si lo ganas ahora? (abierta, sin acabar y sin haberlo contado ya; lo mismo que mira `gana`). Los místicos lo usan para negar el mítico
  function cuenta(d) {
    if (!abierta() || !d) return false;
    const C = alDia();
    return !C.fin && !R.terminada(C.estado) && !C.estado.contados.includes(ppPrefijo(d.dif) + d.g);
  }
  // recoger al acabar: da el premio (cuenta para el tope del día) y empieza la siguiente carrera
  function recoge() {
    const C = alDia();
    if (!C.fin) return null;
    const t = C.fin.premio ? R.cobra(C.tope, hoy()) : null;
    if (t && t.ok) ppDaPremio(C.fin.premio);
    SAVE.carrera = { ...empieza(C.estado.numero + 1), tope: t && t.ok ? t.tope : C.tope };
    ppGuarda();
    return t && t.ok ? C.fin.premio : null;
  }
  // lo que la ventana ya enseñó (para el saltito con confeti al adelantar)
  function vio(puesto, puntos) { alDia().visto = { puesto, puntos }; ppGuarda(); }
  const empleado = id => PP_CARRERA_DATOS.EMPLEADOS.find(e => e.id === id) || null;
  // la línea de la carrera en la ventana de victoria (js/comun/victoria/pantalla-victoria.js)
  function linea(T) {
    const c = T && T.carrera;
    if (!c) return '';
    const txt = c.pendiente ? tr('¡Carrera acabada! Recoge tu cesta en el globo del lateral.')
      : c.llego ? tr('¡Tu globo ha llegado a la merienda!') : tr('+{n} en la carrera de globos · vas {p}.º', { n: c.pasos, p: c.puesto });
    return `<div class="pp-gana-carrera">${txt}</div>`;
  }
  const cobradasHoy = () => { const C = alDia(); return C.tope.dia === hoy() ? C.tope.cobradas : 0; };
  return Object.freeze({ NIVEL, abierta, alDia, fin, gana, cuenta, recoge, vio, empleado, cobradasHoy, linea });
})();
