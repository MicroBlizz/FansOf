// Fans of Armada · adaptador · el INSPECTOR del laboratorio (tarea 903): un panel con los números de la nave tocada, sacados de su ficha
// (AR.laboratorio.ficha): la carga de cada sector del escudo, el blindaje, el casco, los módulos (rotos o aturdidos), la recarga de cada
// torre, las cargas de antimisiles y el capitán. ACERCAR lleva la cámara a la nave. No decide nada.
//   AR.labInspector.monta(contenedor, { acerca })  →  { muestra(ficha | null), oculta() }
'use strict';
AR.labInspector = (() => {
  const T = () => AR.TEXTOS.laboratorio.inspector;
  const SECTOR = () => AR.TEXTOS.barra.sectores;
  const entero = v => Math.round(v);
  const decimal = v => (Math.round(v * 10) / 10).toLocaleString(document.documentElement.lang || 'es');
  function el(etiqueta, clase, texto, datos) {
    const e = document.createElement(etiqueta);
    if (clase) e.className = clase;
    if (texto) e.textContent = tr(texto, datos);
    return e;
  }
  // una lista con su título y una línea por cosa ([texto, datos, clase])
  function bloque(titulo, lineas) {
    const caja = el('div', 'ar-lab-bloque');
    if (titulo) caja.append(el('h4', '', titulo));
    for (const [texto, datos, clase] of lineas) caja.append(el('div', clase || '', texto, datos));
    return caja;
  }
  const lineaSector = s => (s.apagado ? [T().apagado, { s: tr(SECTOR()[s.sector]) }, 'ar-lab-apagado']
    : [T().sector, { s: tr(SECTOR()[s.sector]), c: entero(s.carga), t: entero(s.tope) }, s.carga < s.tope ? 'ar-lab-gastado' : '']);
  function lineaModulo(m) {
    const datos = { m: tr(m.nombre), s: tr(SECTOR()[m.sector] || m.sector), v: entero(m.vida), t: m.max };
    return m.estado === 'bien' ? [T().modulo, datos] : [`${tr(T().modulo, datos)} · ${tr(T().estados[m.estado])}`, null, 'ar-lab-roto'];
  }
  const lineaTorre = t => (t.espera > 0 ? [T().recarga, { a: tr(t.arma), s: decimal(t.espera) }, 'ar-lab-gastado'] : [T().lista, { a: tr(t.arma) }]);
  function lineaCapitan(c) {
    if (!c.nombre) return [T().sinCapitan];
    if (c.pedida) return [T().capitanPedida, { h: tr(c.nombre) }];
    return c.espera > 0 ? [T().capitanEspera, { h: tr(c.nombre), n: c.espera }] : [T().capitan, { h: tr(c.nombre) }];
  }

  function monta(contenedor, al) {
    const panel = el('section', 'ar-lab-panel ar-lab-inspector');
    panel.hidden = true;
    contenedor.append(panel);
    let mostrada = null;
    function muestra(f) {
      panel.hidden = false;
      mostrada = f;
      if (!f) {
        panel.replaceChildren(el('p', '', T().nada));
        return;
      }
      const cabeza = el('h3', '', T().titulo, { c: tr(f.nombre), id: f.id });
      if (f.diana) cabeza.append(el('small', 'ar-lab-marca', T().diana));
      if (!f.viva) cabeza.append(el('small', 'ar-lab-marca', T().hundida));
      const acerca = el('button', 'ar-boton ar-secundario', T().acerca);
      acerca.type = 'button';
      acerca.addEventListener('click', () => al.acerca(mostrada.id));
      panel.replaceChildren(cabeza,
        bloque(T().escudo, f.escudo.map(lineaSector)),
        bloque('', [[T().blindaje, { v: entero(f.blindaje.v), m: entero(f.blindaje.max) }], [T().casco, { v: entero(f.casco.v), m: entero(f.casco.max) }],
          [T().antimisiles, { c: f.antimisiles.cargas, m: f.antimisiles.max }], lineaCapitan(f.capitan)]),
        bloque(T().modulos, f.modulos.length ? f.modulos.map(lineaModulo) : [[T().sinModulos]]),
        bloque(T().torres, f.torres.map(lineaTorre)),
        acerca);
    }
    return { muestra, oculta: () => { panel.hidden = true; } };
  }
  return Object.freeze({ monta });
})();
