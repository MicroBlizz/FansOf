// Fans of Nova · PANTALLA DE CARGA DE LA MISIÓN (adaptador): el briefing (sector, enemigo, jefe, objetivo y un consejo) y una barra de progreso REAL del precocinado del modo 3D.
// Sale al empezar cada misión, en 2D y en 3D. Mientras se enseña, va llamando a paso() de la tarea de NV.Precocina3d en trozos de pocos ms por fotograma (sin tirones); las reglas (trozos, fases, consejo) son de NV.Carga.
// Estilo cabina (css/cabina.css y css/carga.css). Con ?auto=1 (pruebas y bot) no sale: nvEmpieza cocina de una vez y empieza.
'use strict';
// Los datos del briefing de esta partida: [[etiqueta, valor]...], el título (el sector) y el consejo que toca
function nvBriefing(S) {
  const T = S.tipoSector ? NV_TIPOS_SECTOR[S.tipoSector] : null, d = S.duenoSector, F = d && NOVA_CASCOS.facciones[d];
  const enemigo = d === 'microblizz' ? tr('Núcleo de Microblizz') : F ? tr(F.nombre) : tr('Piratas del vacío');
  const lider = nvFacSector(S) && typeof FACTIONS !== 'undefined' && FACTIONS[d] && FACTIONS[d].leader;
  const jefe = lider ? tr('Nave de') + ' ' + tr(nvCapNombre(lider)) : tr('Rey de los huesos');
  const filas = [[tr('Enemigo'), enemigo], [tr('Jefe'), jefe]];
  if (S.sector) filas.unshift([tr('Peligro'), S.peligro + '/5']);
  const lista = NOVA_CONSEJOS.generales.concat(nvGrafPuedeCamara() ? NOVA_CONSEJOS.camara : []);
  return { titulo: T ? tr(T.nombre) : tr('Sector libre'), txt: T ? tr(T.txt) : '', filas, consejo: tr(NV.Carga.consejo(lista, NVP.camp ? NVP.camp.misiones : 0)) };
}
// El panel: titulo, filas, objetivo, consejo, la barra y el texto de estado
function nvCargaPanel(S, cont) {
  const B = nvBriefing(S), p = nvEl('nv-panel nv-carga'), filas = nvEl('nv-cfilas');
  p.appendChild(nvEl('nv-cmision', tr('MISIÓN')));
  p.appendChild(nvEl('nv-titulo', B.titulo));
  if (B.txt) p.appendChild(nvEl('nv-cdet', B.txt));
  for (const [k, v] of B.filas) { const f = nvEl('nv-cfila'); f.appendChild(nvEl('', k.toUpperCase(), 'b')); f.appendChild(nvEl('', v, 'span')); filas.appendChild(f); }
  p.appendChild(filas);
  const obj = nvEl('nv-carta nv-cobj'); obj.style.setProperty('--col', '#ff9a3c');
  obj.appendChild(nvEl('nv-ctipo', tr('OBJETIVO'))); obj.appendChild(nvEl('nv-cdet', tr('Come chatarra, sube de rango y derrota al jefe: el sector será tuyo.')));
  p.appendChild(obj);
  const con = nvEl('nv-carta nv-cconsejo'); con.style.setProperty('--col', '#ffd93d');
  con.appendChild(nvEl('nv-ctipo', tr('CONSEJO'))); con.appendChild(nvEl('nv-cdet', B.consejo));
  p.appendChild(con);
  const barra = nvEl('nv-cbarra'), rel = nvEl('', '', 'i'), txt = nvEl('nv-ctxt');
  barra.appendChild(rel); p.appendChild(barra); p.appendChild(txt);
  cont.appendChild(p);
  return { p, rel, txt };
}
// Pinta la barra y el texto según la fase ('carga' | 'lista')
function nvCargaPinta(ui, fase, cocina, frac) {
  ui.rel.style.width = Math.round(frac * 100) + '%';
  ui.txt.classList.toggle('nv-lista', fase !== 'carga');
  ui.txt.textContent = fase !== 'carga' ? tr('TOCA PARA EMPEZAR') : cocina ? tr('Cocinando las lonchas 3D…') + ' ' + Math.round(frac * 100) + ' %' : tr('Preparando la misión…');
}
// La cola está hecha y no quedan pilas esperando su PNG (se reintentan en cada fotograma; tras esperaPngMs se sigue y esas van planas)
function nvCargaSinPendientes(tarea, ms) {
  if (!tarea.terminada()) return false;
  if (tarea.pendientes.length) tarea.reintenta();
  return !tarea.pendientes.length || ms >= NV.Carga.T.esperaPngMs;
}
// Enseña la carga de la misión S. `tarea` es NV.Precocina3d.inicia(S) (o null si no hay nada que cocinar); alAcabar() empieza la partida.
// La barra va con lo cocinado de verdad; no se cierra antes de que acabe (ni con un toque); con todo listo, un toque empieza o lo hace sola.
function nvCargaMision(S, tarea, alAcabar) {
  const cont = document.getElementById('nv-paneles'); cont.textContent = '';
  const ui = nvCargaPanel(S, cont), t0 = performance.now(), st = { fase: 'carga', tLista: null, fin: false, raf: 0 };
  const cierra = () => { if (st.fin) return; st.fin = true; cancelAnimationFrame(st.raf); cont.textContent = ''; alAcabar(); };
  const marco = () => {
    if (tarea) NV.Carga.trozo(tarea, () => performance.now(), NV.Carga.T.trozoMs);
    const ms = performance.now() - t0, terminada = !tarea || nvCargaSinPendientes(tarea, ms), c = { cocina: !!tarea, terminada, ms, desdeLista: st.tLista === null ? 0 : ms - st.tLista };
    st.fase = NV.Carga.fase(c);
    if (st.fase !== 'carga' && st.tLista === null) { st.tLista = ms; nvDibuja(S); }   // un fotograma de calentamiento (cachés y lienzos) tras el panel: el primero de verdad no tira
    nvCargaPinta(ui, st.fase, !!tarea, tarea ? NV.Carga.progreso(tarea.hechos, tarea.total) : NV.Carga.progreso(ms, NV.Carga.T.minimo2dMs));
    if (st.fase === 'cierra') cierra(); else st.raf = requestAnimationFrame(marco);
  };
  ui.p.onclick = () => { if (st.fase === 'lista') cierra(); };
  st.raf = requestAnimationFrame(marco);
  return { cierra, estado: st };
}
