// Fans of Armada · adaptador · los MANDOS del banco de aspecto (DOM): la barra (nave, listas desplegables con miniatura de técnica,
// cámara, escudo y arcos, y pausa), un panel por técnica con su lienzo y su rótulo (se ve la elegida, o todas) y una lista desplegable
// por hueco de la nave elegida, con la miniatura de cada pieza. No sabe de reglas: avisa con las funciones que le pasa principal-banco.js.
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
  // si el panel de una técnica se ve con la técnica elegida (una, o «todas»)
  const seVe = (elegida, id) => elegida === 'todas' || elegida === id;
  // el nombre de un hueco: «Torre A», «Estribor 2», «Babor 2», «Cubierta 1»
  function nombreHueco(h) {
    if (h.tipo === 'torre') return tr(T.huecos.torre).replace('{id}', h.id);
    const n = h.id.replace(/\D/g, '');
    const donde = h.orient === 'arriba' ? 'cubierta' : h.orient;
    return tr(T.huecos[donde]).replace('{n}', n);
  }
  // una lista desplegable con miniaturas: un botón con el rótulo, la miniatura y el nombre de lo elegido, que abre la lista de opciones
  // ({ id, texto, imagen }); al pulsar una se cierra y avisa con su id. pon(id) la marca desde fuera
  function desplegable(rotulo, opciones, alElegir) {
    const caja = elemento('div', 'bn-despl');
    const abre = elemento('button', 'bn-boton bn-despl-boton');
    abre.type = 'button';
    const lista = elemento('div', 'bn-despl-lista');
    lista.hidden = true;
    const fila = (o, clase) => {
      const b = elemento('button', clase);
      b.type = 'button';
      if (o.imagen) b.append(Object.assign(elemento('img', 'bn-mini'), { src: o.imagen, alt: '' }));
      b.append(elemento('span', '', o.texto));
      return b;
    };
    const filas = opciones.map(o => {
      const b = fila(o, 'bn-despl-opcion');
      b.addEventListener('click', () => { lista.hidden = true; alElegir(o.id); });
      lista.append(b);
      return b;
    });
    abre.addEventListener('click', e => { e.stopPropagation(); cierraTodas(lista); lista.hidden = !lista.hidden; });
    caja.append(abre, lista);
    function pon(id) {
      const o = opciones.find(x => x.id === id) || opciones[0];
      const texto = elemento('span', 'bn-despl-texto');
      texto.append(elemento('small', 'bn-despl-rotulo', rotulo), elemento('span', '', o.texto));
      const mini = o.imagen ? [Object.assign(elemento('img', 'bn-mini'), { src: o.imagen, alt: '' })] : [];
      abre.replaceChildren(...mini, texto, elemento('span', 'bn-despl-flecha', '▾'));
      opciones.forEach((x, k) => filas[k].classList.toggle('bn-activo', x === o));
    }
    return { caja, pon };
  }
  function cierraTodas(salvo = null) {
    for (const l of document.querySelectorAll('.bn-despl-lista')) if (l !== salvo) l.hidden = true;
  }

  // monta la página en `raiz` con un panel por técnica de `tecnicas`. al = { nave(id), tecnica(id), camara(id), escudo(id), arcos(id),
  // pausa(), hueco(id, pieza) }; minis = { pieza(id) } da la miniatura de cada pieza. Devuelve los lienzos y cómo refrescar la barra y
  // los huecos
  function monta(raiz, naves, tecnicas, al, minis) {
    document.addEventListener('click', () => cierraTodas());   // pulsar fuera cierra las listas abiertas
    const barra = elemento('div', 'bn-barra');
    barra.append(elemento('span', 'bn-titulo', tr(T.titulo)));
    const botonesNave = naves.map(n => boton(tr(n.casco.nombre), () => al.nave(n.id)));
    const opciones = (grupo, ids, textos) => ids.map(id => ({ id, texto: tr(textos[id]), imagen: AR.miniaturasBanco.de(grupo, id) }));
    const listas = {
      tecnica: desplegable(tr(T.listas.tecnica), opciones('tecnica', tecnicas.length > 1 ? [...tecnicas, 'todas'] : tecnicas, T.tecnicas), al.tecnica),
      camara: desplegable(tr(T.listas.camara), opciones('camara', ['tactica', 'cerca'], T.camaras), al.camara),
      escudo: desplegable(tr(T.listas.escudo), opciones('escudo', ['pompa', 'sectores', 'apagado'], T.escudos), al.escudo),
      arcos: desplegable(tr(T.listas.arcos), opciones('arcos', ['no', 'si'], T.siNo), al.arcos),
    };
    const pausa = boton('', al.pausa);
    barra.append(...botonesNave, ...(tecnicas.length > 1 ? [listas.tecnica.caja] : []), listas.camara.caja, listas.escudo.caja, listas.arcos.caja, pausa);
    const paneles = elemento('div', tecnicas.length === 1 ? 'bn-tecnicas bn-solo' : 'bn-tecnicas');
    const lienzos = {}, ms = {}, cajas = {};
    for (const id of tecnicas) {
      const caja = cajas[id] = elemento('div', 'bn-tecnica');
      lienzos[id] = elemento('canvas');
      ms[id] = elemento('span', 'bn-ms');
      caja.append(lienzos[id], elemento('span', 'bn-rotulo', tr(T.tecnicas[id])), ms[id]);
      paneles.append(caja);
    }
    const huecos = elemento('div', 'bn-huecos');
    raiz.append(barra, paneles, huecos);

    function barraAlDia(estado) {
      naves.forEach((n, i) => botonesNave[i].classList.toggle('bn-activo', n.id === estado.nave));
      listas.tecnica.pon(estado.tecnica);
      listas.camara.pon(estado.cerca ? 'cerca' : 'tactica');
      listas.escudo.pon(estado.escudo || 'apagado');
      listas.arcos.pon(estado.arcos ? 'si' : 'no');
      for (const id of tecnicas) cajas[id].hidden = !seVe(estado.tecnica, id);
      paneles.classList.toggle('bn-solo', estado.tecnica !== 'todas' || tecnicas.length === 1);
      pausa.textContent = tr(estado.pausa ? T.sigue : T.pausa);
    }
    // cada hueco, con la lista de las piezas que le caben (ciclo = { torre: [...], modulo: [...] }, null = vacío)
    function huecosAlDia(nave, ciclo) {
      huecos.replaceChildren(elemento('p', 'bn-ayuda', tr(T.ayuda)));
      for (const h of nave.casco.huecos) {
        const piezas = ciclo[h.tipo].map(p => ({ id: p || 'vacio', texto: tr(T.piezas[p || 'vacio']), imagen: p ? minis.pieza(p) : AR.miniaturasBanco.vacio() }));
        const d = desplegable(nombreHueco(h), piezas, id => al.hueco(h.id, id === 'vacio' ? null : id));
        d.pon(nave.eleccion[h.id] || 'vacio');
        d.caja.classList.add('bn-hueco');
        huecos.append(d.caja);
      }
    }
    return { lienzos, ms, barraAlDia, huecosAlDia };
  }
  function cerrado(raiz, texto) {
    raiz.append(elemento('p', 'bn-cerrado', tr(texto)));
  }
  return { monta, cerrado, seVe };
})();
