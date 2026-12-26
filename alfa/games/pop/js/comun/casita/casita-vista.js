// Fans of Pop · LA PESTAÑA CASITA de la ventana de compañeros (tarea 959, ADR 465; la llama js/comun/coleccion/pantalla-album.js):
// la habitación con tus muebles y tus compañeros, cuánto falta para el siguiente y los muebles de cada hueco. Aquí solo se pinta.
'use strict';
const PP_CASITA_HUECOS = Object.freeze({ cama: 'Cama', alfombra: 'Alfombra', cuadro: 'Cuadro', planta: 'Planta', lampara: 'Lámpara', juguete: 'Juguete', pared: 'Pared', suelo: 'Suelo' });
const PP_CASITA_ESTILOS = Object.freeze({ chuche: 'Chuche', playa: 'Playa', espacio: 'Espacio' });
const PP_CASITA_V = { hueco: 'cama' };
function ppCasitaElige(hueco) { play('select'); PP_CASITA_V.hueco = hueco; ppVentanaCompaneros(); }
// un compañero de la casa: al tocarlo da un salto y suelta un corazón
function ppCasitaVecino(id, i) {
  const b = ppPfEl('button', `pp-casa-amigo pp-casa-amigo${i}`);
  b.type = 'button';
  b.setAttribute('aria-label', tr(ppSlimeDe(id).nombre));
  b.appendChild(ppTrajeViste(ppCompMini(id, 92), id));   // en una visita, con mis gorros: los suyos no se guardan
  b.onclick = () => {
    play('select'); ppVibra(15);
    b.classList.remove('pp-casa-salta'); void b.offsetWidth; b.classList.add('pp-casa-salta');
  };
  return b;
}
// `de`: qué habitación se pinta. La mía se toca (`elige`); la de una visita solo se mira (tarea 994)
function ppCasitaCuarto(de = { puesto: PP_CASITA.puesto, vecinos: PP_CASITA.enCasa(), elige: ppCasitaElige }) {
  const cuarto = ppPfEl('div', 'pp-casa');
  cuarto.appendChild(ppPfEl('div', 'pp-casa-estante'));   // debajo de la planta, para que no flote
  ppCasitaPinta(cuarto, 'pared', de.puesto('pared'));
  ppCasitaPinta(cuarto, 'suelo', de.puesto('suelo'));
  for (const hueco of PP_CASITA_R.HUECOS.filter(h => h !== 'pared' && h !== 'suelo')) {
    const estilo = de.puesto(hueco);
    if (!estilo && !de.elige) continue;
    const m = ppPfEl('button', `pp-casa-mueble pp-casa-${hueco}${estilo ? '' : ' pp-casa-vacio'}`, estilo ? ppCasitaDibujo(hueco, estilo) : '+');
    m.type = 'button';
    m.setAttribute('aria-label', tr(PP_CASITA_HUECOS[hueco]));
    if (de.elige) m.onclick = () => de.elige(hueco);
    cuarto.appendChild(m);
  }
  de.vecinos.forEach((id, i) => cuarto.appendChild(ppCasitaVecino(id, i)));
  return cuarto;
}
function ppCasitaFalta(t) {
  const s = PP_CASITA_R.siguiente(PP_CASITA.estrellas());
  if (!s) { t.appendChild(ppPfEl('p', 'pp-cm-explica', tr('¡Tienes todos los muebles!'))); return; }
  const nombre = `${tr(PP_CASITA_HUECOS[s.mueble.hueco])} · ${tr(PP_CASITA_ESTILOS[s.mueble.estilo])}`;
  t.appendChild(ppPfEl('p', 'pp-cm-explica', ppEsc(tr('Siguiente: {m}. Faltan {n} estrellas.', { m: nombre, n: s.faltan }))));
  t.appendChild(ppPfEl('div', 'pp-casa-barra', `<i style="width:${Math.round(s.parte * 100)}%"></i>`));
}
function ppCasitaHuecos(t) {
  const fila = ppPfEl('div', 'pp-casa-huecos');
  for (const hueco of PP_CASITA_R.HUECOS) {
    const b = ppPfEl('button', 'pp-casa-hueco' + (PP_CASITA_V.hueco === hueco ? ' pp-on' : ''), ppEsc(tr(PP_CASITA_HUECOS[hueco])));
    b.type = 'button';
    b.onclick = () => ppCasitaElige(hueco);
    fila.appendChild(b);
  }
  t.appendChild(fila);
}
// los estilos que se enseñan de un hueco: los de estrellas (aunque falten) y los de mundos que ya tienes
function ppCasitaOpciones(hueco, lista) {
  const base = PP_CASITA_R.MUEBLES.filter(x => x.hueco === hueco);
  const mundos = lista.filter(id => id.startsWith(`${hueco}-`)).map(id => ({ id, hueco, estilo: id.slice(hueco.length + 1) }));
  return [...base, ...mundos.filter(m => !PP_CASITA_R.ESTILOS.includes(m.estilo))];
}
// los muebles del hueco elegido: los ganados se ponen al tocarlos (tocar el puesto lo quita); los demás dicen lo que piden
function ppCasitaEstilos(t, nuevos) {
  const hueco = PP_CASITA_V.hueco, puesto = PP_CASITA.puesto(hueco), lista = PP_CASITA.ganados();
  const opciones = ppCasitaOpciones(hueco, lista);
  if (!opciones.length) { t.appendChild(ppPfEl('p', 'pp-cm-explica', tr('Llega con el pack de un mundo.'))); return; }
  const fila = ppPfEl('div', 'pp-casa-estilos');
  for (const m of opciones) {
    const tiene = lista.includes(m.id), es = puesto === m.estilo;
    const pie = tiene ? ppCasitaNombreEstilo(m.estilo) : tr('{n} estrellas', { n: m.estrellas });
    const b = ppPfEl('button', 'pp-casa-estilo' + (es ? ' pp-on' : '') + (tiene ? '' : ' pp-casa-falta'), `${ppCasitaDibujo(hueco, m.estilo)}<b>${ppEsc(pie)}</b>`);
    b.type = 'button'; b.disabled = !tiene;
    if (nuevos.includes(m.id)) b.insertAdjacentHTML('beforeend', `<em class="pp-casa-nuevo">${ppEsc(tr('Nuevo'))}</em>`);
    b.onclick = () => { play('ppPremio'); PP_CASITA.pon(hueco, es ? '' : m.estilo); ppVentanaCompaneros(); };
    fila.appendChild(b);
  }
  t.appendChild(fila);
}
function ppCasitaLlena(t) {
  const nuevos = PP_CASITA.nuevos();
  t.appendChild(ppCasitaCuarto());
  ppCasitaRegalo(t);
  ppCasitaFalta(t);
  ppCasitaHuecos(t);
  ppCasitaEstilos(t, nuevos);
  ppCasitaMundos(t);
  PP_CASITA.ve();
  ppCasitaSube();
  ppTutorial('casita');
}
