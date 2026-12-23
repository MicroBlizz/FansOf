// Fans of Pop · MUNDOS EVENTO (dominio; tarea 857 del tablero): un mundo temporal (p. ej. el Mundo de Nieve) abierto entre dos días locales.
// Cada victoria da copos; los copos alcanzan tramos con premio que se recogen a mano; al cerrar el evento lo ganado NO se pierde: se entrega solo.
// Funciones puras: sin reloj, azar, SAVE, red ni dibujo; la hora (un Date) llega por parámetro.
// Errores como resultados con nombre: copos, no_existe, no_alcanzado, ya_cogido. El cofre 'pequeno' es el de PP_FERIA.COFRES: abrirlo es PP_FERIA.abreCofre (si carga antes) o lo hace la pantalla.
'use strict';
const PP_EVENTO = Object.freeze((() => {
  const COPOS = Object.freeze({ nivel: 1, tresEstrellas: 2, jefe: 3 });
  // días locales inclusivos [año, mes, día]: abierto de las 00:00 del desde a las 23:59:59.999 del hasta
  const EVENTOS = Object.freeze([
    Object.freeze({ id: 'nieve-2026', nombre: 'Mundo de Nieve', desde: Object.freeze([2026, 12, 14]), hasta: Object.freeze([2026, 12, 25]) })
  ]);
  const tr = (copos, premio) => Object.freeze({ copos, premio: Object.freeze(premio) });
  const exclusivo = (tipo, id) => Object.freeze({ tipo, id });
  const TRAMOS = Object.freeze([
    tr(3, { monedas: 30 }),
    tr(6, { ayudas: Object.freeze({ martillo: 1 }) }),
    tr(10, { exclusivo: exclusivo('avatar', 'duende') }),
    tr(14, { monedas: 50 }),
    tr(19, { cofre: 'pequeno' }),
    tr(24, { exclusivo: exclusivo('skin', 'bola-navidad') }),
    tr(30, { ayudas: Object.freeze({ bomba: 1, toques3: 1 }) }),
    tr(36, { exclusivo: exclusivo('marco', 'acebo') }),
    tr(43, { infinitas: 60 }),
    tr(50, { exclusivo: exclusivo('companero', 'copito') })
  ]);
  const ok = v => Object.freeze({ ok: true, ...v });
  const error = e => Object.freeze({ ok: false, error: e });
  const vacia = Object.freeze([]);
  const evento = id => EVENTOS.find(e => e.id === id) || null;
  // Fecha local a medianoche del día [a, m, d] (constructor con argumentos: aguanta los cambios de hora)
  const dia = (f, mas = 0) => new Date(f[0], f[1] - 1, f[2] + mas);
  // ventana de un evento para una hora: abierta de 00:00 del desde a 23:59:59.999 del hasta (locales)
  function ventana(ahora, id) {
    const e = evento(id);
    if (!e) return error('no_existe');
    const abre = dia(e.desde) - ahora;
    const cierra = dia(e.hasta, 1) - ahora;
    const abierta = abre <= 0 && cierra > 0;
    return Object.freeze({ abierta, id: e.id, cierraEn: abierta ? cierra : 0, abreEn: Math.max(0, abre) });
  }
  function copos(estrellas, jefe) {
    if (jefe) return COPOS.jefe;
    return estrellas === 3 ? COPOS.tresEstrellas : COPOS.nivel;
  }
  const nueva = id => Object.freeze({ id, copos: 0, cogidos: vacia });
  const tramo = n => TRAMOS.filter(t => n >= t.copos).length;
  function siguiente(n) {
    const k = tramo(n);
    return k >= TRAMOS.length ? null : Object.freeze({ k, faltan: TRAMOS[k].copos - n });
  }
  function pendientes(estado) {
    const idx = [];
    for (let k = 0; k < tramo(estado.copos); k++) if (!estado.cogidos.includes(k)) idx.push(k);
    return Object.freeze(idx);
  }
  function suma(estado, n) {
    if (!Number.isInteger(n) || n <= 0) return error('copos');
    const nuevo = Object.freeze({ ...estado, copos: estado.copos + n, cogidos: Object.freeze([...estado.cogidos]) });
    return ok({ estado: nuevo, subio: tramo(nuevo.copos) - tramo(estado.copos) });
  }
  function coge(estado, k) {
    if (!Number.isInteger(k) || k < 0 || k >= TRAMOS.length) return error('no_existe');
    if (k >= tramo(estado.copos)) return error('no_alcanzado');
    if (estado.cogidos.includes(k)) return error('ya_cogido');
    const cogidos = Object.freeze([...estado.cogidos, k].sort((a, b) => a - b));
    return ok({ estado: Object.freeze({ ...estado, cogidos }), premio: TRAMOS[k].premio });
  }
  const validoEstado = e => !!e && typeof e === 'object' && typeof e.id === 'string' && Number.isInteger(e.copos) && e.copos >= 0 && Array.isArray(e.cogidos);
  // lo que se entrega solo: los premios pendientes, con todos los alcanzados ya cogidos (los exclusivos entregados quedan en cogidos)
  function liquida(estado) {
    const premios = pendientes(estado).map(k => TRAMOS[k].premio);
    const cogidos = Object.freeze(Array.from({ length: tramo(estado.copos) }, (_, k) => k));
    return { premios: Object.freeze(premios), estado: Object.freeze({ ...estado, cogidos }) };
  }
  // qué hacer con lo guardado al abrir el juego: { estado, entregar } (entregar = premios que el juego da solo; nada se pierde)
  function alDia(estado, v) {
    const abierta = !!v && v.abierta === true;
    const fuera = abierta ? nueva(v.id) : null;
    if (!validoEstado(estado)) return Object.freeze({ estado: fuera, entregar: vacia });
    if (abierta && estado.id === v.id) return Object.freeze({ estado, entregar: vacia });
    const l = liquida(estado);
    if (v && estado.id === v.id) return Object.freeze({ estado: l.estado, entregar: l.premios });
    return Object.freeze({ estado: fuera, entregar: l.premios });
  }
  // pasados los 50 copos (el último tramo), cada 5 copos más dan un repetido del compañero del evento (Pepins, 16-12-2026: así se puede subir a
  // 5 estrellas jugando). `estado.extras`: los ya dados. daExtras devuelve { estado (con extras al día), n: los que toca dar ahora }
  const EXTRA = Object.freeze({ cada: 5, companero: 'muneco' });
  const extras = n => Math.max(0, Math.floor((n - TRAMOS[TRAMOS.length - 1].copos) / EXTRA.cada));
  function daExtras(estado) {
    const ya = Number.isInteger(estado.extras) ? estado.extras : 0, total = extras(estado.copos);
    return Object.freeze({ estado: Object.freeze({ ...estado, extras: Math.max(ya, total) }), n: Math.max(0, total - ya) });
  }
  // la sorpresa de Nochebuena y Navidad (Pepins, 16-12-2026): el 24 y el 25 de diciembre, con el evento abierto, un cofre al abrir su
  // ventana, una vez cada día. `ahora` es la hora (local) y `dadas`, los días ya dados. Devuelve { dia, premio } o null
  const SORPRESAS = Object.freeze({ 24: Object.freeze({ cofre: 'pequeno' }), 25: Object.freeze({ cofre: 'pequeno' }) });
  function sorpresa(ahora, v, dadas = vacia) {
    const f = new Date(ahora), d = f.getMonth() === 11 ? f.getDate() : 0;
    if (!v || v.abierta !== true || !SORPRESAS[d] || dadas.includes(d)) return null;
    return Object.freeze({ dia: d, premio: SORPRESAS[d] });
  }
  return Object.freeze({ COPOS, EVENTOS, TRAMOS, SORPRESAS, EXTRA, ventana, copos, nueva, tramo, siguiente, pendientes, suma, coge, alDia, sorpresa, extras, daExtras });
})());
