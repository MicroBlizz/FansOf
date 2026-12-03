// Fans of Pop · FICHA DEL AMIGO, la tarjeta (tarea 522, reporte 113; boceto «tarjeta de jugador» elegido por Pepins): al tocar a un amigo y pulsar PERFIL se abre
// su tarjeta: su cara, su apodo, chips de estrellas y días seguidos, barras de mundos y de compañeros, y CORAZÓN y RETAR como en su hoja. Los datos los pide
// PP_AMIGOS_SRV.ficha (pop_amigo_ficha_ver); las mías se mandan solas con el latido (ppAmFichaSube). Va tras el flag 'amigo-ficha'.
// Reglas en js/amigos-ficha-reglas.js; aquí solo se pinta.
'use strict';
const ppAmFichaActiva = () => NUCLEO.flag('amigo-ficha', 'Pop: perfil del amigo en la pestaña Amigos (tarea 522)', false);
const PP_AM_FICHA = { subida: '', pedido: 0 };
// mis cifras al servidor, solo si han cambiado desde la última vez (un latido cada 45 s no repite lo mismo)
function ppAmFichaSube() {
  if (!ppAmFichaActiva()) return;
  const c = PP_AMIGO_FICHA.cifrasPropias({ mejor: SAVE.mejor, diasSeguidos: SAVE.diasSeguidos, cole: ppCole() }), clave = (CUENTA.usuario || '') + JSON.stringify(c);   // con el usuario: otra cuenta en el mismo móvil sube lo suyo
  if (clave === PP_AM_FICHA.subida) return;
  PP_AMIGOS_SRV.guardaFicha(c).then(r => { if (r.ok) PP_AM_FICHA.subida = clave; });
}
function ppAmFichaBarra(titulo, n, total) {
  const b = ppAmEl('div', 'pp-amf-caja');
  b.append(ppAmEl('small', 'pp-amf-rotulo', tr('{t} {n} / {total}', { t: titulo, n, total })));
  const barra = ppAmEl('div', 'pp-amf-barra'), relleno = ppAmEl('i', '');
  relleno.style.width = PP_AMIGO_FICHA.porcentaje(n, total) + '%';
  barra.appendChild(relleno); b.appendChild(barra);
  return b;
}
function ppAmFichaPinta(t, f, a) {
  t.appendChild(ppAmCara(f.perfil, 96));
  t.appendChild(ppAmEl('p', 'pp-amf-nombre', f.nombre || tr('Alguien')));
  if (!f.cifras) { t.appendChild(ppAmEl('p', 'pp-sub', tr('Todavía no ha subido sus cifras. Le saldrán cuando juegue con la última versión.'))); if (a) t.appendChild(ppAmHojaBotones(a, true)); return; }
  const chips = ppAmEl('div', 'pp-amf-chips');
  chips.append(ppAmEl('span', 'pp-amf-chip', tr('{n} estrellas', { n: f.estrellas })), ppAmEl('span', 'pp-amf-chip', tr('{n} días seguidos', { n: f.dias })));
  t.appendChild(chips);
  t.append(ppAmFichaBarra(tr('Mundos'), Math.min(PP_MUNDOS.length, f.mundo + 1), PP_MUNDOS.length),
    ppAmFichaBarra(tr('Compañeros'), f.companeros, PP_SLIME_IDS.length));
  if (a) t.appendChild(ppAmHojaBotones(a, true));
}
// abre la tarjeta del amigo de ese código; mientras llega, un «un momento»; si falla, su frase amable
function ppAmFichaAbre(a) {
  const t = ppAbre(`<h2>${tr('Perfil')}</h2>`);
  t.classList.add('pp-am', 'pp-amf');
  t.appendChild(ppAmEl('p', 'pp-sub', tr('Un momento…')));
  ppBotonVolver(t, ppVentanaAmigos, { tema: 'amigos' });
  const mio = ++PP_AM_FICHA.pedido;   // si se cierra o se abre otra ventana antes de que llegue, la respuesta no pinta nada
  PP_AMIGOS_SRV.ficha(a.codigo).then(r => {
    const espera = t.querySelector('.pp-sub');
    if (mio !== PP_AM_FICHA.pedido || !espera || !t.isConnected) return;
    espera.remove();
    if (!r.ok) { t.appendChild(ppAmEl('p', 'pp-am-aviso', ppAmAviso(r.motivo))); return; }
    ppAmFichaPinta(t, r, ppAmAmigoDe(a.codigo));
  });
}
