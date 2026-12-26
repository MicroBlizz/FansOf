// Fans of Pop · FICHA DEL AMIGO, la tarjeta (tarea 522, reporte 113; boceto «tarjeta de jugador» elegido por Pepins): al tocar a un amigo y pulsar PERFIL se abre
// su tarjeta: su panel de perfil como en el VS (marco, postal, personaje y apodo; tarea 576), pastillas de estrellas (o puntos) y días seguidos, barras «gominola» de mundos y de compañeros, y CORAZÓN y RETAR como en su hoja. Los datos los pide
// PP_AMIGOS_SRV.ficha (pop_amigo_ficha_ver); las mías se mandan solas con el latido (ppAmFichaSube).
// Reglas en js/comun/amigos/amigos-ficha-reglas.js; aquí solo se pinta.
'use strict';
const PP_AM_FICHA = { subida: '', pedido: 0 };
// mis cifras al servidor, solo si han cambiado desde la última vez (un latido cada 45 s no repite lo mismo)
function ppAmFichaSube() {
  const c = PP_AMIGO_FICHA.cifrasPropias({ mejor: SAVE.mejor, diasSeguidos: SAVE.diasSeguidos, cole: ppCole() }), clave = (CUENTA.usuario || '') + JSON.stringify(c);   // con el usuario: otra cuenta en el mismo móvil sube lo suyo
  if (clave === PP_AM_FICHA.subida) return;
  PP_AMIGOS_SRV.guardaFicha(c).then(r => { if (r.ok) PP_AM_FICHA.subida = clave; });
}
// estilo «gominola» (Pepins, 11-12-2026, tarea 576): una pastilla con su icono y su cifra, y una barra gordita a rayas de caramelo
// con el icono a la izquierda y la cifra dentro. `clase` pone los colores (css/amigos.css)
function ppAmFichaPastilla(icono, n, rotulo, clase) {
  const p = ppAmEl('span', 'pp-amf-chip ' + clase);
  p.insertAdjacentHTML('afterbegin', ppIcono(icono, 34));
  p.append(ppAmEl('b', '', String(n)), ppAmEl('small', '', rotulo));
  return p;
}
function ppAmFichaBarra(titulo, n, total, icono, clase) {
  const b = ppAmEl('div', 'pp-amf-caja ' + clase), ico = ppAmEl('span', 'pp-amf-ico'), tubo = ppAmEl('div', 'pp-amf-barra'), relleno = ppAmEl('i', '');
  ico.appendChild(icono);
  relleno.style.width = PP_AMIGO_FICHA.porcentaje(n, total) + '%';
  tubo.append(relleno, ppAmEl('small', 'pp-amf-rotulo', tr('{t} {n} / {total}', { t: titulo, n, total })));
  b.append(ico, tubo);
  return b;
}
function ppAmFichaPinta(t, f, a) {
  t.appendChild(ppPerfilLienzo(f.perfil, f.nombre));   // su tarjeta como en el VS, con su nombre (tarea 576)
  if (!f.cifras) { t.appendChild(ppAmEl('p', 'pp-sub', tr('Todavía no ha subido sus cifras. Le saldrán cuando juegue con la última versión.'))); if (a) t.appendChild(ppAmHojaBotones(a, true)); return; }
  const chips = ppAmEl('div', 'pp-amf-chips');
  chips.append(ppAmFichaPastilla('i-estrella', f.puntos, tr('puntos'), 'pp-amf-oro'),
    ppAmFichaPastilla('i-racha', f.dias, tr('días seguidos'), 'pp-amf-naranja'));
  const planeta = document.createElement('span'); planeta.innerHTML = ppIcono('i-planeta', 36, '#7ec8ff');
  t.appendChild(chips);
  t.append(ppAmFichaBarra(tr('Mundos'), Math.min(PP_MUNDOS.length, f.mundo + 1), PP_MUNDOS.length, planeta.firstElementChild, 'pp-amf-celeste'),
    ppAmFichaBarra(tr('Compañeros'), f.companeros, PP_SLIME_IDS.length, ppCompMini('bunny', 36), 'pp-amf-rosa'));
  if (a) t.appendChild(ppAmHojaBotones(a, true));
  if (a && ppEsPruebas()) t.appendChild(ppBoton(tr('VER SU CASITA'), 'pp-btn2 pp-casa-pon pp-casa-regalito', () => ppCasitaVisita(a)));
}
// abre la tarjeta del amigo de ese código; mientras llega, un «un momento»; si falla, su frase amable
function ppAmFichaAbre(a) {
  const t = ppAbre(`<h2>${tr('Perfil')}</h2>`);
  t.classList.add('pp-am', 'pp-amf');
  t.appendChild(ppAmEl('p', 'pp-sub', tr('Un momento…')));
  ppBotonVolver(t, ppVentanaAmigos, { tema: 'amigos' });
  const mio = ++PP_AM_FICHA.pedido;   // si se cierra o se abre otra ventana antes de que llegue, la respuesta no pinta nada
  const vigente = () => mio === PP_AM_FICHA.pedido && t.isConnected && !!t.querySelector('.pp-sub');
  PP_AMIGOS_SRV.ficha(a.codigo).then(r => {
    if (!vigente()) return;
    if (!r.ok) { t.querySelector('.pp-sub').remove(); t.appendChild(ppAmEl('p', 'pp-am-aviso', ppAmAviso(r.motivo))); return; }
    // su panel de perfil lleva un fondo que solo se sabe ahora: se espera solo por ese (js/comun/partida/carga-dibujos.js)
    PP_CARGA.cuando(PP_CARGA.deFondos([PP_PERFIL.fondoDe(r.perfil, PP_MI.cat)]), () => {
      if (!vigente()) return;
      t.querySelector('.pp-sub').remove();
      ppAmFichaPinta(t, r, ppAmAmigoDe(a.codigo));
    });
  });
}
