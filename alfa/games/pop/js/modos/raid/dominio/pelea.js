// Fans of Pop · RAID, la pelea contra el jefe CEO (dominio puro, tarea 488, nodo n2): en qué fase va, qué ataque suelta y cuándo, cuándo enseña el
// punto débil y cómo se carga el golpe de equipo. Sin reloj ni azar: la hora (ms del servidor, desde epoch) y las cifras (PP_CFG.raid.pelea) entran
// por parámetro, así todos los móviles ven lo mismo a la vez. `valeDebil` y `equipo` son las reglas que copia el servidor (SQL) y el de mentira.
'use strict';
const PP_RAID_PELEA = (() => {
  // 1, 2 o 3 según la vida que le queda tras los golpes (vida 0 o menos = fase 3)
  function fase(vida, golpes, cfg) {
    if (!(vida > 0)) return 3;
    const queda = (vida - golpes) / vida;
    if (queda > cfg.fases[0]) return 1;
    return queda > cfg.fases[1] ? 2 : 3;
  }
  // el ataque en marcha a esa hora o null: cada ciclo suelta uno, a la mitad del ciclo, y los tipos van rotando
  function ataque(ms, f, cfg) {
    const a = cfg.ataques;
    const cada = a.cadaMs[f - 1];
    const n = Math.floor(ms / cada);
    const tipo = a.tipos[n % a.tipos.length];
    const desdeMs = n * cada + Math.floor(cada / 2);
    const hastaMs = desdeMs + a.duraMs[tipo];
    if (ms < desdeMs || ms >= hastaMs) return null;
    return { tipo, desdeMs, hastaMs, progreso: (ms - desdeMs) / a.duraMs[tipo] };
  }
  // el punto débil: ¿está a la vista y cuánto le queda?
  function debil(ms, cfg) {
    const d = cfg.debil;
    const t = ms % d.cadaMs;
    return t < d.duraMs ? { activo: true, restaMs: d.duraMs - t } : { activo: false, restaMs: 0 };
  }
  // ¿vale un golpe al punto débil a esa hora? (con margen, por los que llegan algo tarde en la tanda)
  function valeDebil(ms, cfg) {
    const d = cfg.debil;
    return ms % d.cadaMs < d.duraMs + d.margenMs;
  }
  // mientras el jefe saca el maletín se protege: los golpes no cuentan
  function escudo(ms, f, cfg) {
    const a = ataque(ms, f, cfg);
    return !!a && a.tipo === 'maletin';
  }
  // el golpe de equipo: estado { carga, desdeMs } → nuevo estado { carga, desdeMs, estalla } (no muta); la ventana se reabre al pasarse de ventanaMs
  function equipo(estado, ms, golpes, cfg) {
    const e = cfg.equipo;
    if (golpes <= 0) return { carga: estado.carga, desdeMs: estado.desdeMs, estalla: false };
    const caducada = estado.desdeMs === null || ms - estado.desdeMs > e.ventanaMs;
    const carga = (caducada ? 0 : estado.carga) + golpes;
    const desdeMs = caducada ? ms : estado.desdeMs;
    return carga >= e.umbral ? { carga: 0, desdeMs: null, estalla: true } : { carga, desdeMs, estalla: false };
  }
  // 0..1 para pintar la barra de carga del equipo
  function cargaVisible(estado, ms, cfg) {
    const e = cfg.equipo;
    if (estado.desdeMs === null || ms - estado.desdeMs > e.ventanaMs) return 0;
    return Math.min(1, estado.carga / e.umbral);
  }
  const danoDebil = (n, cfg) => n * cfg.debil.vale;

  return Object.freeze({ fase, ataque, debil, valeDebil, escudo, equipo, cargaVisible, danoDebil });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_PELEA;
