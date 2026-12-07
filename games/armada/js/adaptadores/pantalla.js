// Fans of Armada · adaptador · PANTALLA: lo que va encima del lienzo en HTML: la cabecera con el turno y la fase, el botón de confirmar,
// el del modo de viaje de la orden, la lista de la escuadra (con la marca de orden de cada nave, para seleccionarla), la barra de la nave
// seleccionada (frenar, borrar la orden, no disparar), la leyenda de los
// tres tipos de daño, la elección de la escuadra al empezar y el cartel del final. No decide nada: avisa por las funciones
// que le pasa principal.js. Los textos salen de AR.TEXTOS y pasan por tr().
'use strict';
AR.pantalla = (() => {
  const T = AR.TEXTOS;
  const piezas = {};

  function el(etiqueta, clase, texto, datos) {
    const e = document.createElement(etiqueta);
    if (clase) e.className = clase;
    if (texto) e.textContent = tr(texto, datos);
    return e;
  }
  function boton(texto, alPulsar) {
    const b = el('button', 'ar-boton', texto);
    b.type = 'button';
    b.addEventListener('click', alPulsar);
    return b;
  }
  function leyenda() {
    const p = el('p', 'ar-leyenda');
    for (const tipo of Object.keys(T.leyenda)) {
      const s = el('span', '', T.leyenda[tipo]);
      s.style.color = AR.pintar.COLOR[tipo];
      p.append(s);
    }
    return p;
  }

  // alBarra = { frena, suelta, fuego, escudo, capitan, formacion }: lo que hace cada botón de la barra de la nave
  function monta(contenedor, alConfirmar, alViajar, alBarra) {
    const cabeza = el('header', 'ar-cabeza');
    piezas.turno = el('span', 'ar-turno');
    piezas.fase = el('span', 'ar-fase');
    piezas.confirmar = boton(T.confirmar, alConfirmar);
    piezas.viaje = boton(T.viaje.rapido, alViajar);
    piezas.viaje.classList.add('ar-secundario');
    piezas.progreso = el('i', 'ar-progreso');
    cabeza.append(el('b', 'ar-titulo', T.titulo), piezas.turno, piezas.fase, piezas.viaje, piezas.confirmar, piezas.progreso);
    piezas.escuadra = el('aside', 'ar-escuadra');
    piezas.barra = el('nav', 'ar-barra');
    piezas.frena = boton(T.barra.frena, alBarra.frena);
    piezas.suelta = boton(T.barra.suelta, alBarra.suelta);
    piezas.fuego = boton(T.barra.noDisparar, alBarra.fuego);
    piezas.escudo = boton(T.barra.escudo.ninguno, alBarra.escudo);
    piezas.capitan = boton('', alBarra.capitan);
    piezas.formacion = boton(T.barra.formacion, alBarra.formacion);
    piezas.barra.append(piezas.frena, piezas.suelta, piezas.fuego, piezas.escudo, piezas.capitan, piezas.formacion);
    piezas.barra.querySelectorAll('button').forEach(b => b.classList.add('ar-secundario'));
    piezas.barra.hidden = true;
    piezas.panel = el('section', 'ar-panel');
    piezas.panel.hidden = true;
    contenedor.append(cabeza, piezas.escuadra, leyenda(), piezas.barra, piezas.panel);
  }

  // la lista de la escuadra: una fila por nave propia con su nombre y su marca de orden ('nueva', 'anterior', 'sin'; o caída). La
  // seleccionada va resaltada; pulsar otra viva avisa con su id. Sin lista (null), se vacía
  function escuadra(lista, seleccionada, alSeleccionar) {
    const filas = (lista || []).map(n => {
      const b = boton(`${n.numero} · ${tr(n.nombre)}`, () => alSeleccionar(n.id));
      b.classList.add('ar-nave', n.viva ? `ar-${n.marca}` : 'ar-caida');
      b.classList.toggle('ar-elegida', n.id === seleccionada);
      b.disabled = !n.viva;
      b.append(el('small', '', n.viva ? T.marca[n.marca] : T.caida));
      if (n.viva && !n.fuego) b.append(el('small', 'ar-callada', T.noDispara));
      if (n.viva && n.capitan.pedida) b.append(el('small', 'ar-capitan', T.habilidad));
      if (n.viva && n.formacion) b.append(el('small', 'ar-formacion', T.enFormacion));
      return b;
    });
    piezas.escuadra.replaceChildren(...filas);
  }

  // la barra de la nave seleccionada: nave = { orden, suelta, fuego, refuerzo, capitan, formacion } (orden: si tiene orden; suelta: si va a
  // la deriva; fuego: si dispara; refuerzo: el sector reforzado o null; capitan: su estado, como AR.Capitan; formacion: si va en formación),
  // o null para esconderla; «formación» queda pulsado mientras va en formación. Frenar y borrar
  // la orden se apagan si ya no hay nada que quitar; «no disparar» queda pulsado mientras la nave no dispara, el escudo dice qué sector
  // refuerza y el capitán queda pulsado si usa su habilidad este turno (apagado, con los turnos que le faltan, si recarga)
  function barra(nave) {
    piezas.barra.hidden = !nave;
    if (!nave) return;
    piezas.frena.disabled = !nave.orden && !nave.suelta;
    piezas.suelta.disabled = !nave.orden;
    piezas.fuego.setAttribute('aria-pressed', String(!nave.fuego));
    piezas.fuego.classList.toggle('ar-pulsado', !nave.fuego);
    piezas.escudo.textContent = tr(T.barra.escudo[nave.refuerzo || 'ninguno']);
    piezas.escudo.classList.toggle('ar-pulsado', Boolean(nave.refuerzo));
    const c = nave.capitan;
    piezas.capitan.hidden = !c.habilidad;
    piezas.capitan.textContent = tr(c.espera ? T.barra.capitanEspera : T.barra.capitan, { h: tr(c.nombre).toUpperCase(), n: c.espera });
    piezas.capitan.disabled = c.espera > 0;
    piezas.capitan.setAttribute('aria-pressed', String(c.pedida));
    piezas.capitan.classList.toggle('ar-pulsado', c.pedida);
    piezas.formacion.setAttribute('aria-pressed', String(nave.formacion));
    piezas.formacion.classList.toggle('ar-pulsado', nave.formacion);
  }
  // la cabecera: el número de turno, la frase de la fase (con sus datos, si los lleva) y si se puede confirmar
  function estado(n, fase, datos, puedeConfirmar) {
    piezas.turno.textContent = tr(T.turno, { n });
    piezas.fase.textContent = tr(T.fases[fase], datos);
    piezas.confirmar.disabled = !puedeConfirmar;
    progreso(0);
    viaje(null);
    barra(null);
  }
  // el botón del modo de viaje: dice el de la orden que hay ('rapido', 'frente' o 'blanco'), o queda apagado si no hay orden que cambiar (null)
  function viaje(modo) {
    piezas.viaje.textContent = tr(T.viaje[modo || 'rapido']);
    piezas.viaje.disabled = !modo;
  }
  // la barra que avanza bajo la cabecera mientras se ejecuta el turno (f de 0 a 1)
  function progreso(f) {
    piezas.progreso.style.width = `${Math.round(f * 100)}%`;
  }

  // un cartel con título, texto (con sus datos, si lleva huecos) y botones [{ texto, pulsa }]; se cierra al pulsar uno
  function cartel(titulo, texto, botones, datos) {
    const fila = el('div', 'ar-fila');
    for (const b of botones) {
      fila.append(boton(b.texto, () => {
        piezas.panel.hidden = true;
        b.pulsa();
      }));
    }
    piezas.panel.replaceChildren(el('h2', '', titulo), el('p', '', texto, datos), fila);
    piezas.panel.hidden = false;
  }
  // al empezar: la escuadra, de 1 a `max` cascos que se van añadiendo (y quitando la última); `segundos` es lo que dura la ejecución
  // de un turno. Al pulsar EMPEZAR avisa con la lista de cascos
  function elige(cascos, segundos, max, alEmpezar) {
    const elegidos = [];
    const lista = el('p', 'ar-lista');
    const anadir = Object.keys(cascos).map(id => boton(cascos[id].nombre.toUpperCase(), () => cambia(() => elegidos.push(id))));
    const quitar = boton(T.elige.quitar, () => cambia(() => elegidos.pop()));
    quitar.classList.add('ar-secundario');
    const empezar = boton(T.elige.empezar, () => {
      piezas.panel.hidden = true;
      alEmpezar(elegidos.slice());
    });
    function cambia(hacer) {
      hacer();
      lista.textContent = elegidos.length ? elegidos.map(id => tr(cascos[id].nombre)).join(' · ') : tr(T.elige.vacia, { n: max });
      anadir.forEach(b => { b.disabled = elegidos.length >= max; });
      quitar.disabled = !elegidos.length;
      empezar.disabled = !elegidos.length;
    }
    const fila = (...botones) => {
      const f = el('div', 'ar-fila');
      f.append(...botones);
      return f;
    };
    piezas.panel.replaceChildren(el('h2', '', T.elige.titulo), el('p', '', T.elige.texto, { s: segundos, n: max }), fila(...anadir), lista,
      fila(quitar, empezar));
    cambia(() => {});
    piezas.panel.hidden = false;
  }
  function fin(ganador, alRepetir) {
    cartel(T.final[ganador].titulo, T.final[ganador].texto, [{ texto: T.repetir, pulsa: alRepetir }]);
  }
  // el prototipo cerrado fuera del modo desarrollo: solo el aviso
  function cerrado() {
    piezas.confirmar.disabled = true;
    viaje(null);
    cartel(T.titulo, T.soloDesarrollo, []);
  }
  return { monta, estado, viaje, escuadra, barra, progreso, elige, fin, cerrado };
})();
