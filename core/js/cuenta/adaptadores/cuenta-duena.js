// Fans Of · core · CUENTA_DUENA (adaptador): al empezar cada sincronización, de quién es la partida de este aparato frente a la sesión de ahora
// y qué hacer si es de otra cuenta (tarea 740, ADR 385). Las reglas son de CUENTA_SINCRONIA (deQuien, seAparta, vuelve, apunta, hereda, estrena);
// aquí solo se aplican sobre el almacén de la partida (CUENTA_ALMACEN) y se pide la nube de la cuenta de ahora. No toca la nota (meta) ni recarga
// la página: devuelve qué ha pasado y cuenta.js lo aplica.
//   CUENTA_DUENA.alinea({ meta, ses, almacen, nubeDe, registra })   promesa de { meta, accion, nube, texto }:
//     accion 'sigue'    la partida de aquí es de esta cuenta (o pasa a ella): meta es la nota a guardar (la misma si no cambia)
//     accion 'nube'     la de aquí era de otra cuenta y no se toca: se usa la partida de la nube de esta, en nube
//     accion 'partida'  la partida de aquí ya es la de esta cuenta (una apartada que vuelve, o ninguna: texto null); hay que recargar la página
//     accion 'espera'   el navegador no deja escribir o borrar: la de la otra cuenta sigue aquí, sin subirse, y se intenta en la próxima sincronización
//   nubeDe() da la fila de la nube de esta cuenta ({ datos, version, … } o null); registra(donde, error) apunta un fallo en los errores.
'use strict';
const CUENTA_DUENA = (() => {
  const nota = (meta, ses) => CUENTA_SINCRONIA.apunta(meta, ses, { version: meta.version || 0, pendiente: !!meta.pendiente, base: meta.base || '' });
  // la partida de aquí es de otra cuenta: ni se sube ni se ofrece. Nada se pisa hasta saber que lo que lo sustituye está escrito; si el navegador no
  // deja escribir o borrar, se apunta y se espera (accion 'espera'): la partida de la otra cuenta sigue aquí con su nota, sin subirse
  async function ajena(p) {
    const previa = p.almacen.apartada(), actual = p.almacen.texto(), debe = actual !== null && CUENTA_SINCRONIA.seAparta(p.meta);
    if (previa && CUENTA_SINCRONIA.vuelve(previa, p.ses)) {   // vuelve la apartada de esta cuenta; la de ahora, si hay que guardarla, ocupa su sitio
      if (!p.almacen.escribe(previa.texto)) { p.registra('recuperar', 'no se pudo recuperar la partida apartada'); return { meta: p.meta, accion: 'espera' }; }
      if (!debe) p.almacen.quitaApartada(); else if (!p.almacen.aparta(p.meta, actual)) p.registra('apartar', 'no se pudo guardar aparte la partida de otra cuenta');
      return { meta: previa.meta, accion: 'partida', texto: previa.texto };
    }
    if (debe && !p.almacen.aparta(p.meta, actual)) p.registra('apartar', 'no se pudo guardar aparte la partida de otra cuenta');
    const nube = await p.nubeDe();
    if (nube && nube.datos) return { meta: p.meta, accion: 'nube', nube };
    if (actual !== null && !p.almacen.borra()) { p.registra('borrar', 'no se pudo quitar la partida de otra cuenta'); return { meta: p.meta, accion: 'espera' }; }
    return { meta: CUENTA_SINCRONIA.estrena(p.ses), accion: 'partida', texto: null };
  }
  async function alinea(p) {
    const quien = CUENTA_SINCRONIA.deQuien(p.meta, p.ses);
    if (quien === 'ajena') return ajena(p);
    if (quien === 'sin-dueno') return { meta: nota(p.meta, p.ses), accion: 'sigue' };
    if (quien === 'heredable') return { meta: CUENTA_SINCRONIA.hereda(p.ses, p.almacen.hay(), p.meta), accion: 'sigue' };
    // propia: si la cuenta dejó de ser de invitado (se guardó con email o Google, mismo usuario), la nota lo apunta ya, para que no pase por heredable
    return { meta: !!p.meta.invitado !== !!p.ses.invitado ? nota(p.meta, p.ses) : p.meta, accion: 'sigue' };
  }
  return Object.freeze({ alinea });
})();
