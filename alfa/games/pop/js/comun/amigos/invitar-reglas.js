// Fans of Pop · INVITAR A AMIGOS CON PREMIO (dominio; tarea 756, ADR 377): quien entra por tu enlace de amigo y aún no ha ganado el nivel 10 queda
// apuntado como tu invitado (servidor/281). Cuando gana el nivel 10, los dos os lleváis 3 corazones para el bote y 50 monedas; como mucho 10 invitados
// con premio. Aquí: si alguien puede apuntarse, la respuesta del servidor ya limpia, el rótulo de cada invitado y cuánto suma cobrar n premios.
// Funciones puras: sin reloj, azar, SAVE, red ni dibujo. Lo que llega mal se lee como vacío o 0.
'use strict';
const PP_INVITAR = Object.freeze((() => {
  const NIVEL = 10, MAX = 10;
  const PREMIO = Object.freeze({ corazones: 3, monedas: 50 });
  const NOMBRE_MAX = 14;
  const entero = n => (typeof n === 'number' && Number.isFinite(n) ? Math.max(0, Math.trunc(n)) : 0);
  const objeto = x => (x && typeof x === 'object' ? x : {});
  // solo se apunta quien aún no ha ganado el nivel 10 (el servidor lo vuelve a mirar)
  const puedeApuntarse = ganados => entero(ganados) < NIVEL;
  const nombre = n => {
    const t = typeof n === 'string' ? Array.from(n.trim()).slice(0, NOMBRE_MAX).join('') : '';
    return t || null;
  };
  const invitado = x => {
    const i = objeto(x);
    return Object.freeze({ nombre: nombre(i.nombre), perfil: i.perfil && typeof i.perfil === 'object' ? i.perfil : null,
      nivel: Math.min(NIVEL, entero(i.nivel)), premiado: i.premiado === true });
  };
  // la respuesta de pop_invita_estado, limpia: { invitados, cobrar, premiados }; ante un fallo o basura, vacía
  function estado(respuesta) {
    const r = objeto(respuesta), bien = r.ok === true;
    const lista = bien && Array.isArray(r.invitados) ? r.invitados.map(invitado) : [];
    return Object.freeze({ invitados: Object.freeze(lista), cobrar: bien ? entero(r.cobrar) : 0, premiados: bien ? Math.min(MAX, entero(r.premiados)) : 0 });
  }
  // qué pone al lado de un invitado: 'premio' (ya dio el premio) o 'nivel' con por dónde va (de 0 a 10)
  const rotulo = i => (i.premiado ? Object.freeze({ tipo: 'premio' }) : Object.freeze({ tipo: 'nivel', nivel: i.nivel, de: NIVEL }));
  // lo que suman n premios cobrados
  const cobro = n => Object.freeze({ corazones: entero(n) * PREMIO.corazones, monedas: entero(n) * PREMIO.monedas });
  return { NIVEL, MAX, PREMIO, puedeApuntarse, estado, rotulo, cobro };
})());
if (typeof module !== 'undefined') module.exports = PP_INVITAR;
