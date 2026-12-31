// Comprueba que unos datos cumplen el formato de ciudad antes de dibujarlos: devuelve el motivo del primer incumplimiento, o ''.
'use strict';
(() => {
  const { HUE, RUN } = CIUDAD;
  const obj = (v) => !!v && typeof v === 'object' && !Array.isArray(v),
    texto = (v) => typeof v === 'string' && v !== '',
    fecha = (v) => texto(v) && !Number.isNaN(Date.parse(v)),
    lista = (v) => Array.isArray(v),
    num = (v) => typeof v === 'number' && Number.isFinite(v),
    falta = (v) => v === undefined || v === null,
    opcional = (ok) => (v) => falta(v) || ok(v),
    de = (ok) => (v) => lista(v) && v.every(ok),
    forma = (campos) => (v) => obj(v) && Object.entries(campos).every(([k, ok]) => ok(v[k])),
    una = (tabla) => (v) => Object.prototype.hasOwnProperty.call(tabla, v),
    LUZ = una({ verde: 1, ambar: 1, rojo: 1 });
  const nodo = (v) => lista(v) && texto(v[0]) && typeof v[1] === 'string' && lista(v[2]) && una(HUE)(v[3]);
  const REGLAS = {
    id: texto,
    nombre: texto,
    leido: fecha,
    paradas: de(forma({ id: texto, nombre: texto, dibujo: texto })),
    barrios: de(forma({ id: texto, nombre: texto })),
    tareas: de(forma({ id: texto, barrio: texto, nombre: texto, parada: texto, movida: fecha, pizarra: opcional(de(nodo)), pedidos: opcional(de(forma({ nombre: texto, cuando: fecha }))), envios: opcional(de(forma({ commits: lista }))) })),
    llegadas: opcional(de(forma({ barrio: texto, nombre: texto, cuando: fecha }))),
    edificios: opcional(de(obj)),
    carga: opcional(de(forma({ barrio: texto, commits: opcional(lista) }))),
    calma: opcional(forma({ lista: de(lista) })),
    cintas: opcional(forma({ lista: de(forma({ nombre: texto, estado: una(RUN) })) })),
    parque: opcional(forma({ total: num })),
    novedades: opcional(de(forma({ juego: texto, texto: lista }))),
    semaforo: opcional(forma({ estado: LUZ, lista: de(forma({ estado: LUZ })) }))
  };
  CIUDAD.fallaFormato = (d) => {
    if (!obj(d)) return 'los datos no son un objeto';
    const mal = Object.keys(REGLAS).find((k) => !REGLAS[k](d[k]));
    return mal ? `el campo «${mal}» no cumple el formato` : '';
  };
})();
