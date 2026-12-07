// Fans of Armada · adaptador · los MANDOS del banco de aspecto (DOM): la barra (nave, cámara, escudo y pausa), los tres paneles con su lienzo y
// su rótulo, y la lista de huecos de la nave elegida, que cambian de pieza al pulsarlos. No sabe de reglas: avisa con las funciones que
// le pasa principal-banco.js.
'use strict';
AR.mandosBanco = (() => {
  const T = AR.TEXTOS_BANCO;
  function elemento(tipo, clase, texto) {
    const e = document.createElement(tipo);
    if (clase) e.className = clase;
    if (texto !== undefined) e.textContent = texto;
    return e;
  }
  function boton(texto, pulsa, clase = '') {
    const e = elemento('button', `bn-boton ${clase}`, texto);
    e.type = 'button';
    e.addEventListener('click', pulsa);
    return e;
  }
  // el nombre de un hueco: «Torre A», «Estribor 2», «Babor 2», «Cubierta 1»
  function nombreHueco(h) {
    if (h.tipo === 'torre') return tr(T.huecos.torre).replace('{id}', h.id);
    const n = h.id.replace(/\D/g, '');
    const donde = h.orient === 'arriba' ? 'cubierta' : h.orient;
    return tr(T.huecos[donde]).replace('{n}', n);
  }
  // monta la página en `raiz` con un panel por técnica de `tecnicas`. al = { nave(id), camara(), escudo(), arcos(), pausa(), hueco(id) }. Devuelve los lienzos y cómo refrescar la barra y los huecos
  function monta(raiz, naves, tecnicas, al) {
    const barra = elemento('div', 'bn-barra');
    barra.append(elemento('span', 'bn-titulo', tr(T.titulo)));
    const botonesNave = naves.map(n => boton(tr(n.casco.nombre), () => al.nave(n.id)));
    const camara = boton('', al.camara);
    const escudo = boton('', al.escudo);
    const arcos = boton('', al.arcos);
    const pausa = boton('', al.pausa);
    barra.append(...botonesNave, camara, escudo, arcos, pausa);
    const paneles = elemento('div', tecnicas.length === 1 ? 'bn-tecnicas bn-solo' : 'bn-tecnicas');
    const lienzos = {}, ms = {};
    for (const id of tecnicas) {
      const caja = elemento('div', 'bn-tecnica');
      lienzos[id] = elemento('canvas');
      ms[id] = elemento('span', 'bn-ms');
      caja.append(lienzos[id], elemento('span', 'bn-rotulo', tr(T.tecnicas[id])), ms[id]);
      paneles.append(caja);
    }
    const huecos = elemento('div', 'bn-huecos');
    raiz.append(barra, paneles, huecos);

    function barraAlDia(estado) {
      naves.forEach((n, i) => botonesNave[i].classList.toggle('bn-activo', n.id === estado.nave));
      camara.textContent = tr(estado.cerca ? T.camara.cerca : T.camara.tactica);
      escudo.textContent = tr(T.escudo[estado.escudo || 'apagado']);
      arcos.textContent = tr(estado.arcos ? T.arcos.si : T.arcos.no);
      pausa.textContent = tr(estado.pausa ? T.sigue : T.pausa);
    }
    function huecosAlDia(nave) {
      huecos.replaceChildren(elemento('p', 'bn-ayuda', tr(T.ayuda)));
      for (const h of nave.casco.huecos) {
        const b = elemento('button', 'bn-hueco');
        b.type = 'button';
        b.append(elemento('b', '', nombreHueco(h)), tr(T.piezas[nave.eleccion[h.id] || 'vacio']));
        b.addEventListener('click', () => al.hueco(h.id));
        huecos.append(b);
      }
    }
    return { lienzos, ms, barraAlDia, huecosAlDia };
  }
  function cerrado(raiz, texto) {
    raiz.append(elemento('p', 'bn-cerrado', tr(texto)));
  }
  return { monta, cerrado };
})();
