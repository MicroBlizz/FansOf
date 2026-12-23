// Fans of Armada · adaptador · el REGISTRO DE GOLPES del laboratorio (tarea 903): la pestaña GOLPES del panel lateral (AR.labLado). Pinta
// las filas de AR.registro del turno que se ve: quién dispara a quién, con qué arma, cuántas veces, por qué sector y lo que quitó a cada
// capa (lo que no para el escudo se ve en blindaje y casco); los choques, los derribos de la defensa puntual y el total del turno.
//   AR.labGolpes.monta(contenedor)  →  { nodo, muestra(filas | null) }   (null: aún no se ha jugado ningún turno)
'use strict';
AR.labGolpes = (() => {
  const T = () => AR.TEXTOS.laboratorio.golpes;
  const decimal = v => (Math.round(v * 10) / 10).toLocaleString(document.documentElement.lang || 'es');
  function el(etiqueta, clase, texto, datos) {
    const e = document.createElement(etiqueta);
    if (clase) e.className = clase;
    if (texto) e.textContent = tr(texto, datos);
    return e;
  }
  const capas = q => ({ e: decimal(q.escudo), b: decimal(q.blindaje), c: decimal(q.casco) });
  // la fila de un grupo de golpes: su cabecera, lo quitado y sus marcas (EMP, CAE)
  function golpe(f) {
    const caja = el('div', `ar-lab-golpe ar-lab-tipo-${f.tipo}`);
    const sector = AR.TEXTOS.barra.sectores[f.sector];
    caja.append(el('b', '', T().golpe, { t: decimal(f.t), de: f.de, a: f.a, arma: tr(f.arma || T().apoyo), n: f.golpes, s: sector ? tr(sector) : f.sector }));
    const abajo = el('div', '', T().quitado, capas(f.quitado));
    if (f.emp) abajo.append(el('small', 'ar-lab-marca', T().emp));
    if (f.cae) abajo.append(el('small', 'ar-lab-marca', T().cae));
    caja.append(abajo);
    return caja;
  }
  function choque(f) {
    const caja = el('div', 'ar-lab-golpe');
    caja.append(el('b', '', T().choque, { t: decimal(f.t), a: f.naves[0], b: f.naves[1], n: f.golpes }));
    for (const [id, q] of Object.entries(f.quitado)) caja.append(el('div', '', T().deNave, { id, ...capas(q) }));
    if (f.caen.length) caja.append(el('small', 'ar-lab-marca', `${tr(T().cae)}: ${f.caen.join(', ')}`));
    return caja;
  }
  const derribo = f => el('div', 'ar-lab-golpe', T().derribo, { t: decimal(f.t), por: f.por, n: f.golpes, de: f.de, arma: tr(f.arma || T().apoyo) });
  const FILAS = { golpe, choque, derribo };
  // lo quitado entre todos los golpes de las filas, por capa
  function total(filas) {
    const t = { escudo: 0, blindaje: 0, casco: 0 };
    for (const f of filas.filter(x => x.clase === 'golpe')) for (const c of AR.CAPAS) t[c] += f.quitado[c];
    return t;
  }
  function monta(contenedor) {
    const panel = el('div', 'ar-lab-golpes');
    contenedor.append(panel);
    function muestra(filas) {
      if (!filas || !filas.length) {
        panel.replaceChildren(el('p', '', filas ? T().nada : T().sinTurno));
        return;
      }
      panel.replaceChildren(el('p', 'ar-lab-total', T().total, capas(total(filas))), ...filas.map(f => FILAS[f.clase](f)));
    }
    return { nodo: panel, muestra, total };
  }
  return Object.freeze({ monta, total });
})();
