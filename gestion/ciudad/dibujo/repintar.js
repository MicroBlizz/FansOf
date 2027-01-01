// Pone en la página la plantilla de index.html con los valores de la ficha y cambia solo lo que es distinto, para no perder el foco ni el desplazamiento.
'use strict';
(() => {
  const HUECO = /^\{\{([\w.]+)\}\}$/;
  const toma = (e, p) => p.split('.').reduce((o, q) => (o === null || o === undefined ? o : o[q]), e),
    cambia = (s, e) => s.replace(/\{\{([\w.]+)\}\}/g, (m, p) => toma(e, p) ?? '');

  const atributo = (o, { name, value }, e) => {
    const m = value.match(HUECO);
    if (name === 'ref') o.ref = toma(e, m[1]);
    else if (name === 'onclick') o.on = toma(e, m[1]);
    else o.a[name] = cambia(value, e);
  };
  const elemento = (n, g, e) => {
    const o = { g, a: {}, on: null, ref: null, hijos: g === 'canvas' ? [] : hijos(n, e) };
    for (const a of n.attributes) atributo(o, a, e);
    /* los enlaces vienen de los datos: solo https o la propia web */
    if (o.a.href !== undefined) o.a.href = CIUDAD.enlaceSeguro(o.a.href, location.href);
    return o;
  };
  const hijos = (n, e) => [...n.childNodes].flatMap((q) => arma(q, e));
  /* de la plantilla a una lista sencilla de nodos */
  const arma = (n, e) => {
    if (n.nodeType === 3) return [{ texto: cambia(n.data, e) }];
    if (n.nodeType !== 1) return [];
    const g = n.tagName.toLowerCase(),
      lista = (a) => toma(e, n.getAttribute(a).match(HUECO)[1]);
    if (g === 'sc-if') return lista('value') ? hijos(n, e) : [];
    if (g === 'sc-for') return (lista('list') || []).flatMap((v) => hijos(n, { ...e, [n.getAttribute('as')]: v }));
    return [elemento(n, g, e)];
  };

  const ponTexto = (padre, x, texto) => {
    if (x && x.nodeType === 3) {
      if (x.data !== texto) x.data = texto;
      return;
    }
    const y = document.createTextNode(texto);
    if (x) x.replaceWith(y);
    else padre.append(y);
  };
  const elementoDe = (padre, x, g) => {
    if (x && x.nodeType === 1 && x.tagName.toLowerCase() === g) return x;
    const y = document.createElement(g);
    if (x) x.replaceWith(y);
    else padre.append(y);
    return y;
  };
  const ponElemento = (padre, viejo, o) => {
    const x = elementoDe(padre, viejo, o.g);
    for (const { name } of [...x.attributes]) if (!(name in o.a)) x.removeAttribute(name);
    for (const k in o.a) if (x.getAttribute(k) !== o.a[k]) x.setAttribute(k, o.a[k]);
    x.onclick = o.on;
    pon(x, o.hijos);
    if (o.ref) o.ref(x);
  };
  const pon = (padre, lista) => {
    lista.forEach((o, i) => {
      if (o.texto !== undefined) ponTexto(padre, padre.childNodes[i], o.texto);
      else ponElemento(padre, padre.childNodes[i], o);
    });
    while (padre.childNodes.length > lista.length) padre.lastChild.remove();
  };
  /* devuelve la función que repinta: recibe los valores y los pone */
  CIUDAD.pintor = (modelo, destino) => (valores) => pon(destino, arma(modelo, valores));
})();
