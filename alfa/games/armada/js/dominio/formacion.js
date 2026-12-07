// Fans of Armada · dominio · FORMACIÓN: las naves del jugador que van juntas. Cada una guarda su sitio dentro de la formación (cuánto
// delante y cuánto a estribor de un punto de referencia, medido en el marco de la formación) desde que entra; la orden que se da a una se
// traduce a las demás con ese sitio, girado hacia donde mira cada paso de la orden, y todas viajan a la velocidad de la más lenta para no
// deshacerla. Valor inmutable: entrar o salir da una formación nueva. Sin azar ni reloj.
'use strict';
AR.Formacion = class Formacion {
  #marco;   // { x, y, orientacion }: el punto de referencia y hacia dónde mira la formación, o null si está vacía
  #sitios;   // id de nave -> { delante, estribor }

  constructor(marco = null, sitios = new Map()) {
    this.#marco = marco;
    this.#sitios = sitios;
  }

  get ids() { return [...this.#sitios.keys()]; }
  tiene(id) { return this.#sitios.has(id); }
  // el sitio de una nave en la formación, o undefined si no está
  sitio(id) { return this.#sitios.get(id); }

  // entra una nave (con su id, x, y y orientacion): la primera fija el marco (su posición y su orientación); cada una guarda dónde
  // queda respecto a él. Si ya estaba, no cambia nada
  entra(nave) {
    if (this.#sitios.has(nave.id)) return this;
    const marco = this.#marco || { x: nave.x, y: nave.y, orientacion: nave.orientacion };
    const sitios = new Map(this.#sitios);
    sitios.set(nave.id, AR.Formacion.relativo(marco, nave));
    return new Formacion(marco, sitios);
  }
  // sale una nave; si no queda ninguna, el marco se olvida
  sale(id) {
    const sitios = new Map(this.#sitios);
    sitios.delete(id);
    return new Formacion(sitios.size ? this.#marco : null, sitios);
  }

  // los pasos de una orden para otra nave de la formación: `pasos` son los de la nave `id` ({ x, y, orientacion }); para la nave `otra`,
  // cada paso se lleva por la diferencia entre sus sitios, girada hacia donde mira ese paso
  traduce(pasos, id, otra) {
    const a = this.#sitios.get(id);
    const b = this.#sitios.get(otra);
    return pasos.map(p => ({ ...AR.Formacion.lleva(p, p.orientacion, b.delante - a.delante, b.estribor - a.estribor), orientacion: p.orientacion }));
  }
};
// dónde queda un punto respecto a un marco: cuánto delante (hacia su orientación) y cuánto a estribor
AR.Formacion.relativo = (marco, p) => {
  const r = marco.orientacion * Math.PI / 180;
  const dx = p.x - marco.x;
  const dy = p.y - marco.y;
  return { delante: dx * Math.cos(r) + dy * Math.sin(r), estribor: -dx * Math.sin(r) + dy * Math.cos(r) };
};
// un punto llevado `delante` hacia una orientación y `estribor` a su derecha
AR.Formacion.lleva = (p, orientacion, delante, estribor) => {
  const r = orientacion * Math.PI / 180;
  return { x: p.x + delante * Math.cos(r) - estribor * Math.sin(r), y: p.y + delante * Math.sin(r) + estribor * Math.cos(r) };
};
