// Fans of Pop · RAID, el ANUNCIO para usar más objetos (adaptador de pantalla, tarea 495, Pepins, 01-12-2026): quien llega al tope de la semana
// de un objeto (PP_CFG.raid.objetos: topes y anuncios, 2 por objeto) y aún tiene alguno en la mochila ve una ventana «Ya has usado las/los N» con
// VER ANUNCIO: +N HUECOS. Visto entero, el servidor apunta el anuncio (servidor/223) y el tope de ese objeto sube (3; la superbomba, 1): el
// objeto sale de su mochila, no se regala. Sin anuncios en este móvil (ppHayAnuncios: alfa, desarrollo o grifo `anuncios` de core abierto) o sin anuncios que
// queden, el aviso de siempre (lo decide quien llama con ofrece).
// · REGALO (tarea 532, Pepins 03-12-2026): el anuncio del +3 toques, la bomba y el martillo da además 1 objeto de ese tipo
//   (PP_CFG.raid.objetos.regalo) y se ofrece siempre, aunque no tengas ninguno ni hayas llegado al tope: la barra lo enseña con una marca en
//   el botón (regala). Cuenta en los mismos 2 anuncios por objeto que ya apunta el servidor. La superbomba no se regala.
// · ofrece(r, k, tiene): ¿toca la ventana para el objeto k en la raid abierta r, con `tiene` de k en la mochila?
// · regala(r, k): ¿se puede ver ya un anuncio que da 1 objeto k? (la marca del botón)
// · boton(r, k, avisa): el botón VER ANUNCIO: +1 de un objeto que se regala, para ponerlo en otra ventana (la de comprar).
// · abre(r, k, avisa): la abre; `avisa(texto, color)` saca un letrero en la raid (el de PP_RAID_USA).
// Lee de Pop: SAVE, ppTengo, ppGuarda, ppAbre, ppCierra, ppBoton, ppIcono, ppHayAnuncios, ppVerAnuncio, ppBoing, play, tr, PP_CFG. Depende de PP_RAID_OBJETOS y PP_RAID_ANUNCIO_COLA (el anuncio visto sin red se guarda y se apunta al volver: ADR 418).
'use strict';
const PP_RAID_ANUNCIO = (() => {
  const cifras = () => PP_CFG.raid.objetos;
  const vistos = r => { const s = r.sinc.estado(); return (s && s.yo.anuncios) || {}; };
  const quedan = (r, k) => PP_RAID_OBJETOS.anunciosQuedan(cifras(), vistos(r), k);
  // los textos de cada objeto (en masculino o femenino, como su nombre)
  const TITULO = Object.freeze({ superbomba: 'Ya has usado las {n}', bomba: 'Ya has usado las {n}', martillo: 'Ya has usado los {n}', toques3: 'Ya has usado los {n}' });
  const TEXTO = Object.freeze({
    superbomba: 'Mira un anuncio y podrás usar {n} superbombas más.', bomba: 'Mira un anuncio y podrás usar {n} bombas más esta semana.',
    martillo: 'Mira un anuncio y podrás usar {n} martillos más esta semana.', toques3: 'Mira un anuncio y podrás usar {n} «+3 toques» más esta semana.',
  });
  // el regalo (tarea 532): título, texto, botón y letrero de cada objeto que se regala
  const REGALO = Object.freeze({
    toques3: { titulo: 'Un «+3 toques» más', texto: 'Mira un anuncio y llévate 1 «+3 toques».', boton: 'VER ANUNCIO: +1 «+3 TOQUES»', letrero: '+1 «+3 toques»' },
    bomba: { titulo: 'Una bomba más', texto: 'Mira un anuncio y llévate 1 bomba.', boton: 'VER ANUNCIO: +1 BOMBA', letrero: '+1 bomba' },
    martillo: { titulo: 'Un martillo más', texto: 'Mira un anuncio y llévate 1 martillo.', boton: 'VER ANUNCIO: +1 MARTILLO', letrero: '+1 martillo' },
  });
  const huecos = k => PP_RAID_OBJETOS.huecosDe(cifras(), k);
  const regalo = k => (k in REGALO ? PP_RAID_OBJETOS.regaloDe(cifras(), k) : 0);
  const MOTIVOS = Object.freeze({ sin_anuncios: 'Ya no quedan anuncios esta semana.', raid_acabada: 'La raid ya ha terminado.' });

  const puede = (r, k) => !!r.sinc.estado() && ppHayAnuncios() && quedan(r, k) > 0;
  // sin ninguno en la mochila solo vale el anuncio que regala: un hueco solo no serviría
  const ofrece = (r, k, tiene) => k in TEXTO && (tiene > 0 || regalo(k) > 0) && puede(r, k);
  const regala = (r, k) => regalo(k) > 0 && puede(r, k);
  // el regalo entra en la mochila del juego (SAVE.ayudas, como lo que se compra en la tienda)
  function mete(k, n) {
    SAVE.ayudas = SAVE.ayudas || {};
    SAVE.ayudas[k] = ppTengo(k) + n;
    ppGuarda();
  }

  // el anuncio se ha visto entero: el servidor apunta el hueco y la barra se repinta con el tope nuevo
  async function visto(r, k, avisa) {
    const clave = PP_RAID_ANUNCIO_COLA.clave(), res = await r.sinc.anuncio(k, clave), h = huecos(k);
    r.hudT = 0;
    if (res.ok && regalo(k) > 0) { mete(k, regalo(k)); play('ppPremio'); avisa(tr(REGALO[k].letrero), '#b8ffb0'); return; }
    if (res.ok && k === 'superbomba') { play('ppPremio'); avisa(tr('+{n} superbombas más', { n: h }), '#b8ffb0'); return; }   // sin tope semanal (tarea 368)
    if (res.ok) { play('ppPremio'); avisa(h === 1 ? tr('+1 hueco esta semana') : tr('+{n} huecos esta semana', { n: h }), '#b8ffb0'); return; }
    if (res.motivo === 'sin_red' && !res.sinClave) {   // ADR 418: el anuncio visto no se pierde, se guarda con su clave y se apunta al volver la red
      PP_RAID_ANUNCIO_COLA.apunta(r.sinc.raid(), k, clave, regalo(k));
      if (!r.abierta()) return;
      r.avisoRed = true;   // como el de «sin red» (js/modos/raid/adaptadores/sucesos.js): el siguiente estado del servidor lo quita
      r.hud.aviso(tr(PP_RAID_ANUNCIO_COLA.AVISO));
      return;
    }
    ppBoing(0.7);
    avisa(tr(MOTIVOS[res.motivo] || 'No se ha podido apuntar. Prueba otra vez en un rato.'));
  }
  // los textos de la ventana: los del regalo o los de los huecos
  function textos(r, k) {
    if (regalo(k) > 0) return { titulo: tr(REGALO[k].titulo), texto: tr(REGALO[k].texto), boton: tr(REGALO[k].boton) };
    const tope = PP_RAID_OBJETOS.topes(cifras(), vistos(r))[k], h = huecos(k);
    if (k === 'superbomba') return { titulo: tr(TITULO[k], { n: tope }), texto: tr(TEXTO[k], { n: h }), boton: tr('VER ANUNCIO: +{n} SUPERBOMBAS MÁS', { n: h }) };   // sin tope semanal (tarea 368)
    return { titulo: tr(TITULO[k], { n: tope }), texto: tr(TEXTO[k], { n: h }), boton: h === 1 ? tr('VER ANUNCIO: +1 HUECO') : tr('VER ANUNCIO: +{n} HUECOS', { n: h }) };
  }
  // el botón verde que cierra la ventana abierta y pone el anuncio de k; visto entero, visto()
  const botonVer = (r, k, avisa, texto) => ppBoton(texto, 'pp-btn2 pp-anuncio', () => { ppCierra(); ppVerAnuncio('pop-raid-' + k, () => visto(r, k, avisa)); });
  // el botón del anuncio que regala 1 de k, para otra ventana (la de comprar al quedarte sin ninguno, tarea 532)
  const boton = (r, k, avisa) => botonVer(r, k, avisa, tr(REGALO[k].boton));
  function abre(r, k, avisa) {
    const n = quedan(r, k), A = PP_CFG.ayudas[k], { titulo, texto, boton: rotulo } = textos(r, k);
    const t = ppAbre(`<h2>${titulo}</h2>${ppIcono(A.icono || 'i-' + k, 90, '#ffd1ec')}<p class="pp-sub">${texto}</p>`);
    t.classList.add('pp-raid-anuncio');
    const ver = botonVer(r, k, avisa, rotulo);
    const resto = document.createElement('p'); resto.className = 'pp-sub';
    const semana = k !== 'superbomba';   // la superbomba no tiene tope semanal: sus anuncios son «de esta raid» (tarea 368)
    resto.innerHTML = `<small>${n === 1 ? (semana ? tr('Queda 1 anuncio esta semana') : tr('Queda 1 anuncio en esta raid')) : (semana ? tr('Quedan {n} anuncios esta semana', { n }) : tr('Quedan {n} anuncios en esta raid', { n }))}</small>`;
    t.append(ver, resto, ppBoton(k === 'superbomba' ? tr('Seguir sin superbombas') : tr('Ahora no'), 'pp-btn2 pp-volver', ppCierra));
  }

  return Object.freeze({ ofrece, regala, abre, boton });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_ANUNCIO;
