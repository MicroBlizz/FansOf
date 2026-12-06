// Fans of Pop · RAID, los objetos en la pantalla (adaptador de pantalla, tarea 448, nodo n8; Pepins 28-11-2026): qué pasa al tocar un botón de la
// barra de objetos de la raid abierta `r` (la crea js/modos/raid/adaptadores/pantalla.js) y al usarlo en el tablero o contra el jefe CEO.
// · Salen del inventario del juego (SAVE.ayudas, js/comun/tienda/potenciadores.js): «+3 toques» actúa al tocar su botón; la BOMBA y el MARTILLO se eligen (el
//   botón queda marcado) y los usa el siguiente toque en el tablero; el martillo, además, contra el CEO cuando ha bajado a pelear.
// · Se DESCUENTAN del inventario solo cuando el servidor los cuenta (aviso 'objetos' de la sincronía con el total de la raid, guardado en
//   SAVE.raidCuentas por firma, PP_RAID_SUCESOS.cuenta): una respuesta perdida no regala ninguno y, sin red o con un
//   fallo, no se pierde ninguno. Mientras van de camino no se pueden volver a usar (cuenta lo pendiente).
// · Hay un tope por raid de cada tipo (PP_RAID_OBJETOS.topes(PP_CFG.raid.objetos, anuncios vistos), los mismos del servidor). Al llegar al de cualquiera
//   con alguno en la mochila, la ventana del anuncio para más huecos (PP_RAID_ANUNCIO, tarea 495) en vez del aviso.
// · El anuncio que regala 1 objeto (+3 toques, bomba y martillo; tarea 532): su marca va en el botón (lista: anuncio) y la ventana sale al tocarla,
//   y también al tocar un objeto que ya llegó al tope (anuncio(r, k)).
// · Las burbujas de CRISTAL (reglas 2, tarea 626) no se rompen con objetos: rebotan (aro y «¡Rebota!»); si solo hay cristal donde cae, ni se gasta.
// · Sin ninguno en la mochila y sin llegar al tope (tarea 532, Pepins 03-12-2026): «Te has quedado sin bombas», la ventanita de comprar de los
//   niveles (ppVentanaComprarAyuda, js/comun/tienda/ayuda-compra.js) sin salir de la raid, con el botón del anuncio encima si aún regala.
// Lee de Pop: SAVE, ppVentanaComprarAyuda, ppTengo, ppGuarda, ppBoing, ppPlop, ppArpegio, ppVibra, play, tr. Depende de PP_RAID_OBJETOS, PP_RAID_SUCESOS y PP_RAID_ANUNCIO.
'use strict';
const PP_RAID_USA = (() => {
  // los botones de la barra, con el dibujo y el nombre que ya tienen en el juego (PP_CFG.ayudas)
  // el icono, el de PP_CFG.ayudas[k].icono si lo trae (la superbomba, de momento el de la bomba: tarea 460) o 'i-' + k
  const BOTONES = Object.freeze(['toques3', 'bomba', 'martillo', 'superbomba'].map(k => Object.freeze({ k, icono: PP_CFG.ayudas[k].icono || 'i-' + k, nombre: PP_CFG.ayudas[k].nombre })));
  const MOTIVOS = Object.freeze({ tope_objetos: 'Ya has usado todos los de esta raid.', sin_objeto: 'No te quedan. Consigue más en la tienda.', sin_jefe: 'El jefe CEO aún no ha bajado.' });
  const ELIGE = Object.freeze({ bomba: 'Toca dónde va la bomba', martillo: 'Toca dónde va el martillo', superbomba: 'Toca dónde va la superbomba' });
  const cifras = () => PP_CFG.raid.objetos;

  // los de k que tiene en el inventario y no van ya de camino al servidor
  const mios = (r, k) => Math.max(0, ppTengo(k) - r.sinc.pendientes()[k]);
  // el tope de k en esta raid, con los huecos de los anuncios vistos (tarea 495)
  const topeDe = (s, k) => PP_RAID_OBJETOS.topes(cifras(), s.yo.anuncios || {})[k];
  // cuántos puede usar aún: los suyos, sin pasar del tope de la raid
  function quedan(r, k) {
    const s = r.sinc.estado();
    return s ? Math.min(mios(r, k), Math.max(0, topeDe(s, k) - s.yo.objetos[k])) : 0;
  }
  // el tope de k esta semana, con los anuncios vistos (sin estado aún, el de base). Desde la tarea 495 (topes de 20, 15, 15 y 5) todos llevan contador
  function topeSemana(r, k) {
    const s = r.sinc.estado();
    return s ? topeDe(s, k) : PP_RAID_OBJETOS.topes(cifras())[k];
  }
  // cuántos le quedan esta semana (lo que enseña el botón: «4/5»; con un anuncio visto de la superbomba, «1/6»)
  function quedaSemana(r, k) {
    const s = r.sinc.estado();
    return Math.max(0, topeSemana(r, k) - ((s && s.yo.objetos[k]) || 0));
  }
  // lo que enseña la barra: cuántos quedan de cada uno, cuál está elegido y lo que queda de él esta semana
  const lista = r => BOTONES.map(b => ({ k: b.k, n: quedan(r, b.k), elegido: r.elegido === b.k, tope: topeSemana(r, b.k), queda: quedaSemana(r, b.k), anuncio: PP_RAID_ANUNCIO.regala(r, b.k) }));
  // texto: una línea o una lista de líneas (una debajo de otra, más pequeñas para que quepan)
  function letrero(r, texto, color = '#fff') {
    const v = r.vista(), lineas = [].concat(texto), tam = lineas.length > 1 ? 26 : 30;
    lineas.forEach((s, i) => r.fx.flota(s, 270, v.y + v.h - 150 + (i - lineas.length + 1) * tam * 1.2, color, tam));
  }
  function suelta(r) { r.elegido = null; r.hudT = 0; }   // hudT a cero: la barra se repinta en el siguiente fotograma
  // lo que se dice al rechazar k: llegado al tope, en la raid de la semana, cuántos son y cuándo vuelven, en dos líneas (tarea 470), con «las» o
  // «los» según el objeto; la raid de prueba de la alfa no va por semanas: ahí, el aviso de siempre
  const USADOS = Object.freeze({ superbomba: 'Ya has usado las {n} de esta semana.', bomba: 'Ya has usado las {n} de esta semana.',
    martillo: 'Ya has usado los {n} de esta semana.', toques3: 'Ya has usado los {n} de esta semana.' });
  const textoRechazo = (r, motivo, k) => (motivo === 'tope_objetos' && USADOS[k] && r.id !== 'prueba'
    ? [tr(USADOS[k], { n: topeSemana(r, k) }), tr('La raid nueva empieza el lunes.')]
    : MOTIVOS[motivo] && tr(MOTIVOS[motivo]));
  const ANUNCIO_EN = Object.freeze({ tope_objetos: true, sin_objeto: true });   // los rechazos en los que se ofrece el anuncio
  // la ventana del anuncio de k (al tocar la marca del botón, o en vez del aviso al no poder usarlo)
  function anuncio(r, k) {
    suelta(r);
    PP_RAID_ANUNCIO.abre(r, k, (t, c) => letrero(r, t, c));
  }
  // sin ninguno y con sitio esta semana: comprar ahí mismo (y, si aún regala, el anuncio encima); llegado al tope, comprar no serviría
  const SIN = Object.freeze({ toques3: 'Te has quedado sin «+3 toques»', bomba: 'Te has quedado sin bombas', martillo: 'Te has quedado sin martillos',
    superbomba: 'Te has quedado sin superbombas' });
  const puedeComprar = (r, motivo, k) => motivo === 'sin_objeto' && SIN[k] && !!r.sinc.estado() && quedaSemana(r, k) > 0;
  function compra(r, k) {
    suelta(r);
    const avisa = (t, c) => letrero(r, t, c);
    ppVentanaComprarAyuda(k, { titulo: tr(SIN[k]), pausa: false, arriba: PP_RAID_ANUNCIO.regala(r, k) ? [PP_RAID_ANUNCIO.boton(r, k, avisa)] : [],
      alComprar: n => { r.hudT = 0; avisa('+' + n, '#b8ffb0'); } });
  }
  function rechazo(r, motivo, k) {
    ppBoing(0.7);
    if (puedeComprar(r, motivo, k)) { compra(r, k); return; }
    if (ANUNCIO_EN[motivo] && PP_RAID_ANUNCIO.ofrece(r, k, mios(r, k))) { anuncio(r, k); return; }
    const texto = textoRechazo(r, motivo, k);
    if (texto) letrero(r, texto);
  }
  // sin ninguno que usar: o no tiene, o ya llegó al tope de esta raid; sin estado de la raid aún no se sabe: solo el «boing»
  function sinNinguno(r, k) {
    if (!r.sinc.estado()) { ppBoing(0.7); return; }
    rechazo(r, mios(r, k) > 0 ? 'tope_objetos' : 'sin_objeto', k);
  }

  function masToques(r) {
    const res = r.sinc.usar('toques3');
    if (!res.ok) { rechazo(r, res.motivo, 'toques3'); return; }
    letrero(r, tr('+{n} toques', { n: res.toques }), '#b8ffb0');
    ppArpegio(1, 4, 0.07, 0.12); ppVibra(20);
  }
  // se toca el botón del objeto k
  function pulsa(r, k) {
    const estaba = r.elegido === k;
    suelta(r);
    if (estaba) { play('select'); return; }   // tocarlo otra vez lo suelta
    if (quedan(r, k) < 1) { sinNinguno(r, k); return; }
    if (k === 'toques3') { masToques(r); return; }
    r.elegido = k;
    play('select');
    letrero(r, tr(ELIGE[k]));
  }
  // la superbomba en (x, y): la cámara se aleja para ver su alcance y vuelve sola, y salen su fiesta kawaii en la casilla y su explosión de
  // cosas bonitas donde quedará la casilla en pantalla; devuelve ese sitio, para que el «+N» salga ahí y no donde estaba el dedo
  function superbomba(r, x, y) {
    const sitio = r.verAlcance(x, y);
    r.fx.fiesta(x, y);
    r.fx.estallido(sitio[0], sitio[1]);
    return sitio;
  }
  // las burbujas de cristal que ha tocado un objeto (tarea 626: las ayudas no las rompen): rebotan con un aro, como un pop que no entra, y el
  // letrero «¡Rebota!» junto al dedo (px, py)
  function rebota(r, celdas, px, py) {
    if (!celdas.length) return;
    for (const [a, b] of celdas) r.fx.pop(a, b, false, true);
    r.fx.flota(tr('¡Rebota!'), px, py - 50, '#5ec8ff', 30);
    ppBoing(1.3);
  }
  // un toque en la burbuja (x, y) con un objeto elegido; true si se lo ha quedado el objeto (ya no es un toque normal)
  function enTablero(r, x, y, px, py) {
    const k = r.elegido;
    if (!k) return false;
    if (quedan(r, k) < 1) { suelta(r); sinNinguno(r, k); return true; }   // ya no quedan: se dice, y el toque no se gasta como uno normal
    const vivas = PP_RAID_OBJETOS.celdas({ k, x, y }, cifras()).filter(([a, b]) => r.sinc.viva(a, b));
    const cristal = vivas.filter(([a, b]) => r.sinc.tipoEn(a, b) === PP_RAID_TIPOS.CRISTAL);
    if (!vivas.length) { ppBoing(0.75); return true; }   // ahí no queda nada: no se gasta y sigue elegido
    if (cristal.length === vivas.length) { rebota(r, cristal, px, py); return true; }   // solo cristal (tarea 626): rebota, no se gasta y sigue elegido
    const res = r.sinc.usar(k, x, y);
    suelta(r);
    if (res.ok) rebota(r, cristal, px, py);
    if (!res.ok) { rechazo(r, res.motivo, k); return true; }
    const [qx, qy] = k === 'superbomba' ? superbomba(r, x, y) : [px, py];
    PP_RAID_SUCESOS.revienta(r, res.reventadas, qx, qy, res.tocadas);
    const fuerte = k !== 'martillo';   // la bomba y la superbomba sacuden más que el martillo
    r.fx.tiembla(k === 'superbomba' ? 1 : fuerte ? 0.7 : 0.45);
    ppArpegio(fuerte ? 0 : 3, 4, 0.05, 0.14); ppVibra(k === 'superbomba' ? 70 : fuerte ? 40 : 25);
    return true;
  }
  // un toque al CEO con el martillo o la superbomba elegidos y el jefe peleando: un martillazo; true si lo ha sido
  function enCeo(r, px, py) {
    const k = r.elegido;
    if (!PP_RAID_OBJETOS.alJefe([k]) || !r.resumen || !r.resumen.jefe.activo || quedan(r, k) < 1) return false;
    const res = r.sinc.usar(k);
    suelta(r);
    if (!res.ok) { rechazo(r, res.motivo, k); return true; }
    r.golpe = 1;
    PP_RAID_PELEA_VISTA.tuyo(r, res.golpes);   // en la pelea (tarea 488) esa vida es tuya, no de otros jugadores
    r.fx.tiembla(k === 'superbomba' ? 1 : 0.75);
    if (k === 'superbomba') r.fx.estallido(px, py);
    r.fx.flota('-' + res.golpes, px, py - 40, '#ff8f8a', 56);
    ppPlop(0.45); ppVibra(40);
    r.voces.ceo('golpe', true);
    return true;
  }

  // lo ya descontado del inventario en ESTA raid (por su firma: PP_RAID_SUCESOS.cuenta)
  const descontados = r => PP_RAID_SUCESOS.cuenta(r).gastados;
  // el servidor cuenta `total` = { toques3, bomba, martillo, superbomba } usados en esta raid: sale del inventario lo que aún no se había descontado.
  // Así una respuesta que se pierde no regala objetos (el siguiente estado los cuenta) y nada se descuenta dos veces
  function confirmados(r, total) {
    if (!r.firma) return;
    const ya = descontados(r);
    let cambia = false;
    SAVE.ayudas = SAVE.ayudas || {};
    for (const k of PP_RAID_OBJETOS.TIPOS) {
      const falta = (total[k] || 0) - ya[k];
      if (falta <= 0) continue;
      SAVE.ayudas[k] = Math.max(0, ppTengo(k) - falta);
      ya[k] += falta;
      cambia = true;
    }
    if (!cambia) return;
    ppGuarda();
    r.hudT = 0;
  }
  // la tanda con objetos no ha valido: no se ha gastado ninguno; si el motivo se entiende, se dice
  function error(r, motivo) {
    r.hudT = 0;
    if (r.abierta() && MOTIVOS[motivo]) letrero(r, tr(MOTIVOS[motivo]));
  }
  const MANEJA = Object.freeze({ objetos: confirmados, error });
  const recibe = (r, nombre, datos) => { if (MANEJA[nombre]) MANEJA[nombre](r, datos); };

  return Object.freeze({ BOTONES, lista, quedan, pulsa, anuncio, enTablero, enCeo, recibe });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_USA;
