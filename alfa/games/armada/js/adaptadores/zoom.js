// Fans of Armada · adaptador · ZOOM: los gestos sobre el mapa (tarea 728). Reparte lo que pasa en el lienzo entre el juego y la cámara
// (AR.camara): la rueda acerca hacia el puntero; dos dedos pellizcan y mueven a la vez; los botones derecho y central del ratón, y
// cualquier arrastre fuera de la planificación, mueven la vista; un dedo o el botón izquierdo, mientras se planifica, juegan (pulsar y
// arrastrar la orden, en puntos del mapa ya con la cámara deshecha). Un dedo no juega hasta que se levanta o se mueve un poco: si antes
// llega el segundo, es un pellizco y no deja ninguna orden. Con la vista acercada o movida sale el botón VER TODO, que vuelve a verlo
// todo: el mapa entero con un marco alrededor (AR.camara.todo, tarea 743).
// Fuera del combate (sin mapa que ver) la cámara no se mueve.
//   AR.zoom.monta({ lienzo, ui, mapa, cfg, mano, alCambiar })  →  { vista(), entera(), centra(punto, aumento) }
//     mano = { combate() (si hay mapa que mirar), planifica() (si un dedo juega), pulsa(p), arrastra(p), suelta() };
//     alCambiar(): la cámara se ha movido, hay que repintar
'use strict';
AR.zoom = (() => {
  const TEMBLOR = 8;    // píxeles del lienzo que puede moverse un dedo sin dejar de esperar al segundo
  const LINEA = 16;     // píxeles por línea, para las ruedas que cuentan en líneas (deltaMode 1); las de páginas (2), el alto del lienzo

  function monta({ lienzo, ui, mapa, cfg, mano, alCambiar }) {
    const C = AR.camara;
    let vista = C.todo(mapa, cfg);
    const punteros = new Map();   // id del puntero -> su punto en el lienzo
    let modo = null;              // 'juego' | 'espera' | 'mueve' | 'dedos' | 'quieto' (queda un dedo de un pellizco) | null
    let espera = null;            // dónde se apoyó el dedo que espera
    let dedos = null;             // { centro, largo } de los dos dedos en el último movimiento

    const verTodo = document.createElement('button');
    verTodo.type = 'button';
    verTodo.className = 'ar-boton ar-secundario ar-vertodo';
    verTodo.textContent = tr(AR.TEXTOS.verTodo);
    verTodo.hidden = true;
    verTodo.addEventListener('click', () => pon(C.todo(mapa, cfg)));
    ui.append(verTodo);

    function pon(v) {
      vista = v;
      verTodo.hidden = !C.acercada(v, mapa, cfg);
      alCambiar();
    }
    // del evento al lienzo: el lienzo se estira con CSS, así que se deshace la escala
    function enLienzo(ev) {
      const r = lienzo.getBoundingClientRect();
      return { x: (ev.clientX - r.left) * lienzo.width / r.width, y: (ev.clientY - r.top) * lienzo.height / r.height };
    }
    const alMapa = p => C.aMapa(vista, p);
    function juega(p) {
      espera = null;
      modo = 'juego';
      mano.pulsa(alMapa(p));
    }
    // dos dedos (el segundo que llega, o los que quedan al levantar un tercero): lo que hacía el primero se olvida y empieza el pellizco
    function empiezaDedos() {
      espera = null;
      if (modo === 'juego') mano.suelta();
      modo = 'dedos';
      dedos = C.dedos(...[...punteros.values()].slice(0, 2));
    }
    function baja(ev) {
      if (ev.button === 1) ev.preventDefault();   // el botón central mueve la vista, no abre el desplazamiento del navegador
      if (lienzo.setPointerCapture) lienzo.setPointerCapture(ev.pointerId);
      const p = enLienzo(ev);
      punteros.set(ev.pointerId, p);
      if (punteros.size === 2) return empiezaDedos();
      if (punteros.size > 2) return undefined;
      if (ev.button === 1 || ev.button === 2 || !mano.planifica()) modo = 'mueve';
      else if (ev.pointerType === 'touch') {
        modo = 'espera';
        espera = p;
      } else juega(p);
      return undefined;
    }
    function mueve(ev) {
      const antes = punteros.get(ev.pointerId);
      if (!antes) return;   // el ratón pasando por encima sin pulsar
      const p = enLienzo(ev);
      punteros.set(ev.pointerId, p);
      if (modo === 'dedos' && punteros.size === 2) {
        const ahora = C.dedos(...punteros.values());
        if (mano.combate()) pon(C.pellizco(vista, dedos, ahora, mapa, cfg));
        dedos = ahora;
      } else if (modo === 'mueve' && mano.combate()) pon(C.mueve(vista, { x: p.x - antes.x, y: p.y - antes.y }, mapa, cfg));
      else if (modo === 'espera' && Math.hypot(p.x - espera.x, p.y - espera.y) > TEMBLOR) {
        juega(espera);
        mano.arrastra(alMapa(p));
      } else if (modo === 'juego') mano.arrastra(alMapa(p));
    }
    function sube(ev) {
      if (!punteros.delete(ev.pointerId)) return;
      if (modo === 'espera' && ev.type === 'pointerup') juega(espera);   // un toque sin segundo dedo: es una pulsación
      if (modo === 'juego') mano.suelta();
      espera = null;
      if (punteros.size === 2) empiezaDedos();
      else modo = punteros.size ? 'quieto' : null;
    }
    function rueda(ev) {
      ev.preventDefault();
      if (!mano.combate()) return;
      const unidad = { 1: LINEA, 2: lienzo.height }[ev.deltaMode] || 1;
      pon(C.acerca(vista, Math.exp(-ev.deltaY * unidad * cfg.rueda), enLienzo(ev), mapa, cfg));
    }
    lienzo.addEventListener('pointerdown', baja);
    lienzo.addEventListener('pointermove', mueve);
    lienzo.addEventListener('pointerup', sube);
    lienzo.addEventListener('pointercancel', sube);
    lienzo.addEventListener('wheel', rueda, { passive: false });
    lienzo.addEventListener('contextmenu', ev => ev.preventDefault());   // el botón derecho mueve la vista
    return { vista: () => vista, entera: () => pon(C.todo(mapa, cfg)), centra: (p, z) => pon(C.centra(p, z, mapa, cfg)) };
  }
  return Object.freeze({ monta });
})();
