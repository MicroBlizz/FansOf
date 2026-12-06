// Fans of Armada · adaptador · PANTALLA: lo que va encima del lienzo en HTML: la cabecera con el turno y la fase, el botón de confirmar,
// el del modo de viaje de la orden, la leyenda de los tres tipos de daño, la elección de casco al empezar y el cartel del final. No decide nada: avisa por las funciones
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

  function monta(contenedor, alConfirmar, alViajar) {
    const cabeza = el('header', 'ar-cabeza');
    piezas.turno = el('span', 'ar-turno');
    piezas.fase = el('span', 'ar-fase');
    piezas.confirmar = boton(T.confirmar, alConfirmar);
    piezas.viaje = boton(T.viaje.rapido, alViajar);
    piezas.viaje.classList.add('ar-secundario');
    piezas.progreso = el('i', 'ar-progreso');
    cabeza.append(el('b', 'ar-titulo', T.titulo), piezas.turno, piezas.fase, piezas.viaje, piezas.confirmar, piezas.progreso);
    piezas.panel = el('section', 'ar-panel');
    piezas.panel.hidden = true;
    contenedor.append(cabeza, leyenda(), piezas.panel);
  }

  // la cabecera: el número de turno, la frase de la fase (con sus datos, si los lleva) y si se puede confirmar
  function estado(n, fase, datos, puedeConfirmar) {
    piezas.turno.textContent = tr(T.turno, { n });
    piezas.fase.textContent = tr(T.fases[fase], datos);
    piezas.confirmar.disabled = !puedeConfirmar;
    progreso(0);
    viaje(null);
  }
  // el botón del modo de viaje: dice el de la orden que hay ('rapido' o 'frente'), o queda apagado si no hay orden que cambiar (null)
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
  // al empezar: qué casco llevas; `segundos` es lo que dura la ejecución de un turno
  function elige(cascos, segundos, alElegir) {
    const botones = Object.keys(cascos).map(id => ({ texto: cascos[id].nombre.toUpperCase(), pulsa: () => alElegir(id) }));
    cartel(T.elige.titulo, T.elige.texto, botones, { s: segundos });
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
  return { monta, estado, viaje, progreso, elige, fin, cerrado };
})();
