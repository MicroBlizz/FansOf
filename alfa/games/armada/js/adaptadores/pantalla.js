// Fans of Armada · adaptador · PANTALLA: lo que va encima del lienzo en HTML: la cabecera con el turno, la chatarra, el objetivo y la fase, el botón de confirmar,
// el del modo de viaje de la orden, la lista de la escuadra (con la marca de orden de cada nave, para seleccionarla), la barra de la nave
// seleccionada (frenar, borrar la orden, no disparar, el escudo con su mini menú de sectores), la leyenda de los
// tres tipos de daño, la elección de la escuadra al empezar, el mapa del sistema de la campaña, el astillero y el cartel del final. No decide nada: avisa por las funciones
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
  function boton(texto, alPulsar, datos) {
    const b = el('button', 'ar-boton', texto, datos);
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

  // el mini menú del escudo: los cuatro sectores alrededor de la nave (la proa arriba), cada uno un botón que lo enciende o lo apaga
  function menuEscudo(alSector) {
    const menu = el('div', 'ar-menu-escudo');
    menu.hidden = true;
    piezas.sectores = {};
    for (const s of AR.SECTORES) {
      piezas.sectores[s] = boton('', () => alSector(s));
      piezas.sectores[s].classList.add('ar-secundario', `ar-sector-${s}`);
      menu.append(piezas.sectores[s]);
    }
    menu.append(el('span', 'ar-sector-nave', T.barra.sectores.nave));
    return menu;
  }
  // pinta el mini menú: cada sector con su nombre y su carga (en puntos), pulsado si está encendido; el último encendido no se puede apagar
  function pintaMenu(abierto, escudo) {
    piezas.menu.hidden = !abierto;
    if (!abierto) return;
    const encendidos = AR.SECTORES.length - escudo.apagados.length;
    for (const s of AR.SECTORES) {
      const on = !escudo.apagados.includes(s);
      const b = piezas.sectores[s];
      b.textContent = tr(on ? T.barra.sectores.encendido : T.barra.sectores.apagado, { s: tr(T.barra.sectores[s]), n: Math.round(escudo.carga[s]) });
      b.setAttribute('aria-pressed', String(on));
      b.classList.toggle('ar-pulsado', on);
      b.disabled = on && encendidos === 1;
    }
  }

  // alBarra = { frena, suelta, fuego, escudo, sector, capitan, formacion }: lo que hace cada botón de la barra de la nave (sector(s), el de
  // cada sector del mini menú del escudo)
  function monta(contenedor, alConfirmar, alViajar, alBarra) {
    const cabeza = el('header', 'ar-cabeza');
    piezas.turno = el('span', 'ar-turno');
    piezas.fase = el('span', 'ar-fase');
    piezas.chatarra = el('span', 'ar-chatarra');
    piezas.objetivo = el('span', 'ar-objetivo');
    piezas.confirmar = boton(T.confirmar, alConfirmar);
    piezas.viaje = boton(T.viaje.rapido, alViajar);
    piezas.viaje.classList.add('ar-secundario');
    piezas.progreso = el('i', 'ar-progreso');
    cabeza.append(el('b', 'ar-titulo', T.titulo), piezas.turno, piezas.chatarra, piezas.objetivo, piezas.fase, piezas.viaje, piezas.confirmar, piezas.progreso);
    piezas.escuadra = el('aside', 'ar-escuadra');
    piezas.barra = el('nav', 'ar-barra');
    piezas.frena = boton(T.barra.frena, alBarra.frena);
    piezas.suelta = boton(T.barra.suelta, alBarra.suelta);
    piezas.fuego = boton(T.barra.noDisparar, alBarra.fuego);
    piezas.escudo = boton('', alBarra.escudo);
    piezas.capitan = boton('', alBarra.capitan);
    piezas.formacion = boton(T.barra.formacion, alBarra.formacion);
    piezas.barra.append(piezas.frena, piezas.suelta, piezas.fuego, piezas.escudo, piezas.capitan, piezas.formacion);
    piezas.barra.querySelectorAll('button').forEach(b => b.classList.add('ar-secundario'));
    piezas.barra.hidden = true;
    piezas.panel = el('section', 'ar-panel');
    piezas.panel.hidden = true;
    piezas.menu = menuEscudo(alBarra.sector);
    contenedor.append(cabeza, piezas.escuadra, leyenda(), piezas.menu, piezas.barra, piezas.panel);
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

  // la barra de la nave seleccionada: nave = { orden, suelta, fuego, escudo, menuEscudo, capitan, formacion } (orden: si tiene orden; suelta:
  // si va a la deriva; fuego: si dispara; escudo: { carga, tope, apagados } por sector; menuEscudo: si su mini menú está abierto; capitan:
  // su estado, como AR.Capitan; formacion: si va en formación), o null para esconderla; «formación» queda pulsado mientras va en formación.
  // Frenar y borrar la orden se apagan si ya no hay nada que quitar; «no disparar» queda pulsado mientras la nave no dispara, el escudo
  // dice cuántos sectores lleva encendidos (pulsado con el menú abierto) y el capitán queda pulsado si usa su habilidad este turno
  // (apagado, con los turnos que le faltan, si recarga)
  function barra(nave) {
    piezas.barra.hidden = !nave;
    pintaMenu(Boolean(nave && nave.menuEscudo), nave && nave.escudo);
    if (!nave) return;
    piezas.frena.disabled = !nave.orden && !nave.suelta;
    piezas.suelta.disabled = !nave.orden;
    piezas.fuego.setAttribute('aria-pressed', String(!nave.fuego));
    piezas.fuego.classList.toggle('ar-pulsado', !nave.fuego);
    piezas.escudo.textContent = tr(T.barra.escudo, { n: AR.SECTORES.length - nave.escudo.apagados.length });
    piezas.escudo.setAttribute('aria-expanded', String(Boolean(nave.menuEscudo)));
    piezas.escudo.classList.toggle('ar-pulsado', Boolean(nave.menuEscudo));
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
  // el objetivo de la misión en la cabecera (los turnos que lleva en él de los que pide), con el nombre del de `escenario` (su id en
  // T.campana) y, si tiene límite, los turnos que quedan (`quedan`); nada en la escaramuza (null)
  function objetivo(o, escenario = null, quedan = null) {
    const texto = (escenario && T.campana[escenario]?.objetivo) || T.objetivo;
    const limite = quedan === null ? '' : ` · ${quedan === 1 ? tr(T.queda) : tr(T.quedan, { n: quedan })}`;
    piezas.objetivo.textContent = o ? tr(texto, { n: o.llevados, t: o.turnos }) + limite : '';
  }
  // la chatarra recogida en el marcador de la cabecera
  function chatarra(n) {
    piezas.chatarra.textContent = tr(T.chatarra, { n: Math.round(n) });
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
  // al empezar, la escaramuza: las dos escuadras, de 1 a `max` naves cada una, que se van añadiendo (y quitando la última). Cada nave sale
  // con el capitán de su casco, y pulsarla en la lista pasa al siguiente de `capitanes` (y a «sin capitán»). Si el enemigo se deja vacío,
  // saca las mismas naves que tú. `segundos` es lo que dura la ejecución de un turno. Al pulsar EMPEZAR avisa con las dos listas de
  // { casco, capitan } (la enemiga vacía si no se eligió)
  function elige(cascos, capitanes, modulos, segundos, max, alEmpezar) {
    const bandos = { propias: [], enemigas: [] };
    const vueltas = [...Object.keys(capitanes), null];
    const piezasDe = [...Object.keys(modulos), null];   // lo que pasa por un hueco al pulsarlo: cada módulo y vacío
    const siguiente = (lista, v) => lista[(lista.indexOf(v) + 1) % lista.length];
    const empezar = boton(T.elige.empezar, () => {
      piezas.panel.hidden = true;
      const pedida = n => ({ casco: n.casco, capitan: n.capitan, modulos: n.huecos.filter(Boolean) });
      alEmpezar(bandos.propias.map(pedida), bandos.enemigas.map(pedida));
    });
    const fila = (...botones) => {
      const f = el('div', 'ar-fila');
      f.append(...botones);
      return f;
    };
    // una escuadra: su título, una fila para añadir cada casco y quitar la última, y la lista con el capitán y los huecos de cada nave
    // una nave nueva de la lista: su casco con el capitán de serie y sus huecos con los módulos de serie (vacíos los que sobran)
    const nueva = id => {
      const serie = cascos[id].modulos ?? [];
      return { casco: id, capitan: cascos[id].capitan ?? null, huecos: Array.from({ length: cascos[id].huecos ?? 0 }, (_, i) => serie[i] ?? null) };
    };
    function escuadraDe(bando, titulo) {
      const lista = el('div', 'ar-fila ar-lista');
      const anadir = Object.keys(cascos).filter(id => cascos[id].escaramuza !== false).map(id => boton(cascos[id].nombre.toUpperCase(), () => cambia(() => bandos[bando].push(nueva(id)))));
      const quitar = boton(T.elige.quitar, () => cambia(() => bandos[bando].pop()));
      quitar.classList.add('ar-secundario');
      function pinta() {
        const naves = bandos[bando];
        const etiqueta = n => `${tr(cascos[n.casco].nombre)} · ${n.capitan ? tr(capitanes[n.capitan].nombre) : tr(T.elige.sinCapitan)}`;
        const filas = naves.map(n => {
          const capitan = boton(etiqueta(n), () => cambia(() => { n.capitan = siguiente(vueltas, n.capitan); }));
          const huecos = n.huecos.map((m, i) => boton(m ? tr(modulos[m].corto) : tr(T.elige.hueco), () => cambia(() => { n.huecos[i] = siguiente(piezasDe, m); })));
          [capitan, ...huecos].forEach(b => b.classList.add('ar-secundario'));
          huecos.forEach(b => b.classList.add('ar-hueco'));
          const f = el('div', 'ar-fila ar-nave-elegida');
          f.append(capitan, ...huecos);
          return f;
        });
        const vacia = bando === 'enemigas' ? T.elige.igual : T.elige.vacia;
        lista.replaceChildren(...(filas.length ? filas : [el('span', '', vacia, { n: max })]));
        anadir.forEach(b => { b.disabled = naves.length >= max; });
        quitar.disabled = !naves.length;
      }
      return { nodos: [el('h3', '', titulo), fila(...anadir, quitar), lista], pinta };
    }
    const propias = escuadraDe('propias', T.elige.tuya);
    const enemigas = escuadraDe('enemigas', T.elige.enemiga);
    function cambia(hacer) {
      hacer();
      propias.pinta();
      enemigas.pinta();
      empezar.disabled = !bandos.propias.length;
    }
    // la ayuda larga, plegada: si no, en una pantalla baja empuja las listas y EMPEZAR fuera de la vista
    const ayuda = el('details', 'ar-ayuda');
    ayuda.append(el('summary', '', T.elige.ayuda), el('p', '', T.elige.texto, { s: segundos, n: max }));
    piezas.panel.replaceChildren(el('h2', '', T.elige.titulo), el('p', '', T.elige.corto, { n: max }), ayuda, ...propias.nodos,
      ...enemigas.nodos, fila(empezar));
    cambia(() => {});
    piezas.panel.hidden = false;
  }
  // el cartel del final: el de la escaramuza o, con `escenario` (su id en T.campana), el suyo, que lleva al astillero; datos = { c: chatarra
  // recogida }
  function fin(ganador, alRepetir, escenario = null, datos = {}) {
    const f = escenario ? T.campana[escenario][ganador] ?? T.final[ganador] : T.final[ganador];
    cartel(f.titulo, f.texto, [{ texto: escenario ? T.astillero.ir : T.repetir, pulsa: alRepetir }], datos);
    if (escenario && ganador === 'enemigo') piezas.panel.insertBefore(el('p', '', T.repite), piezas.panel.lastChild);   // ADR 361
  }
  // el astillero: v = { flota, cascos, modulos, oferta, vendidos, elegido ({ nave, hueco } o null) }; al = { repara(nave, capa),
  // elige(nave, hueco), monta(modulo), amplia(nave), salir() }. Si la flota tiene huecos de más por dar (el premio del jefe), cada nave
  // lleva su botón de AMPLIAR. Se vuelve a pintar entero tras cada acción
  function astillero(v, al) {
    const lista = v.flota.naves.map((n, i) => {
      const f = el('div', 'ar-fila ar-nave-elegida');
      const nombre = el('b', '', `${i + 1} · ${tr(v.cascos[n.casco].nombre)}`);
      const reparar = ['casco', 'blindaje'].filter(k => n.danos[k] > 0)
        .map(k => boton(T.astillero[k], () => al.repara(i, k), { n: n.danos[k] }));
      reparar.forEach(b => { b.disabled = v.flota.chatarra <= 0; });
      const amplia = v.flota.ampliar > 0 ? [boton(T.astillero.amplia, () => al.amplia(i))] : [];
      const huecos = Array.from({ length: AR.astillero.huecosDe(n, v.cascos) }, (_, h) => {
        const m = n.modulos[h];
        const b = boton(m ? v.modulos[m].corto : T.elige.hueco, () => al.elige(i, h));
        b.classList.add('ar-secundario', 'ar-hueco');
        b.classList.toggle('ar-pulsado', Boolean(v.elegido && v.elegido.nave === i && v.elegido.hueco === h));
        return b;
      });
      f.append(nombre, ...(reparar.length ? reparar : [el('span', '', T.astillero.entera)]), ...huecos, ...amplia);
      return f;
    });
    const oferta = v.oferta.modulos.map(m => {
      const vendido = v.vendidos.includes(m);
      const b = boton(vendido ? T.astillero.vendido : T.astillero.modulo, () => al.monta(m), { m: tr(v.modulos[m].corto), p: v.oferta.precio });
      b.disabled = vendido || !v.elegido || v.flota.chatarra < v.oferta.precio;
      return b;
    });
    const fila = (...nodos) => {
      const f = el('div', 'ar-fila');
      f.append(...nodos);
      return f;
    };
    const salir = boton(T.astillero.salir, al.salir);
    const premio = v.flota.ampliar > 0 ? [el('p', '', v.flota.ampliar === 1 ? T.astillero.premioUno : T.astillero.premio, { n: v.flota.ampliar })] : [];
    piezas.panel.replaceChildren(el('h2', '', T.astillero.titulo), el('p', '', T.astillero.texto), ...premio, el('h3', '', T.chatarra, { n: v.flota.chatarra }),
      ...lista, el('h3', '', T.astillero.oferta), fila(...oferta), fila(salir));
    piezas.panel.hidden = false;
  }
  // el mapa del sistema de la campaña: v = { nodos: [{ id, estado ('superado' | 'siguiente' | 'cerrado'), jugable }], naves, chatarra,
  // actual (id del escenario que toca, o null), acabado }; al = { juega(id), nueva(), volver() }
  function mapa(v, al) {
    const S = T.sistema;
    const nodos = v.nodos.map((n, i) => {
      const f = el('div', `ar-fila ar-nodo ar-nodo-${n.estado}`);
      f.append(el('b', '', `${i + 1} · ${tr(S.nodos[n.id])}`), el('span', '', n.jugable || n.estado === 'superado' ? S.estado[n.estado] : S.pronto));
      return f;
    });
    const botones = el('div', 'ar-fila');
    if (v.actual) botones.append(boton(S.jugar, () => al.juega(v.actual)));
    const nueva = boton(S.nueva, al.nueva);
    nueva.classList.add('ar-secundario');
    botones.append(nueva, boton(S.volver, al.volver));
    let texto = S.espera;
    if (v.acabado) texto = S.acabado;
    else if (v.actual) texto = S.texto;
    piezas.panel.replaceChildren(el('h2', '', S.titulo), el('p', '', texto), el('h3', '', S.flota, { n: v.naves, c: v.chatarra }), ...nodos, botones);
    piezas.panel.hidden = false;
  }
  // la pantalla de inicio: ESCARAMUZA o CAMPAÑA
  // con alLaboratorio (solo en modo desarrollo), también la entrada del laboratorio (tarea 903)
  function inicio(alEscaramuza, alCampana, alLaboratorio = null) {
    const botones = [{ texto: T.inicio.escaramuza, pulsa: alEscaramuza }, { texto: T.inicio.campana, pulsa: alCampana }];
    if (alLaboratorio) botones.push({ texto: T.laboratorio.entrada, pulsa: alLaboratorio });
    cartel(T.titulo, T.inicio.texto, botones);
  }
  // el cartel de un escenario de campaña antes de empezar (su id en T.campana; datos = los huecos de su texto)
  function escenario(id, datos, alEmpezar) {
    cartel(T.campana[id].titulo, T.campana[id].texto, [{ texto: T.elige.empezar, pulsa: alEmpezar }], datos);
  }
  // el final del sistema solar: su cartel, VOLVER (la flota sigue guardada) y CAMPAÑA NUEVA
  function finSistema(alVolver, alNueva) {
    cartel(T.sistema.final.titulo, T.sistema.final.texto, [{ texto: T.sistema.volver, pulsa: alVolver }, { texto: T.sistema.nueva, pulsa: alNueva }]);
  }
  // el prototipo cerrado fuera del modo desarrollo: solo el aviso
  function cerrado() {
    piezas.confirmar.disabled = true;
    viaje(null);
    cartel(T.titulo, T.soloDesarrollo, []);
  }
  // quita el cartel que haya (el laboratorio sale del final por su barra, sin pulsar el botón del cartel)
  function cierraCartel() {
    piezas.panel.hidden = true;
  }
  return { cierraCartel, monta, estado, viaje, escuadra, barra, progreso, chatarra, objetivo, elige, inicio, mapa, escenario, fin, astillero, finSistema, cerrado };
})();
