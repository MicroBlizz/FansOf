// Fans Of · /gestion · CIUDAD · principal (tarea 1083, ADR 500): la COMPOSICIÓN de la pestaña «Ciudad» del grupo Tablero. Al abrirla monta el marco con el dibujo
// (ciudad/index.html), pide gestion_ciudad cada minuto mientras se ve (aplicacion/refresco.js), lo pasa al formato de ciudad (dominio/lector.js) y se lo manda.
// El dibujo no recibe nunca el token. Al salir de la sesión se quita el marco. Usa de gestion/index.html: rpc(), leerToken(), textoError() y $(); de los
// demás, GESTION_NAV, GESTION_ENLACE y TABLERO.enlaceTarea.
'use strict';
(() => {
  const PAN = 'pan-ciudad', TOPE_MS = 20000, TOPE_GITHUB_MS = 8000;
  const reloj = { ahora: () => Date.now(), espera: (ms, fn) => setTimeout(fn, ms), cancela: id => clearTimeout(id) };
  const pan = $(PAN);
  let vista = null;   // el <iframe>, desde que se abre la pestaña hasta que se sale
  const marco = CIUDAD.marco({ origen: location.origin, ventana: () => (vista ? vista.contentWindow : null) });

  // El nombre bonito de un juego; '' si el panel solo sabe su id (el lector lo escribe entonces con mayúscula)
  const nombreJuego = id => { const n = GESTION_NAV.nombreDe(id); return n === id ? '' : n; };
  const enlaceRecursos = p => GESTION_ENLACE.arma(location, { seccion: 'recursos' }, [['rrama', p.rama]]);
  // Con la sesión caducada hay que volver a entrar; lo demás se vuelve a intentar solo (aplicacion/refresco.js)
  const porQue = e => (/sin_acceso/.test(e.message) ? textoError(e) : 'No se han podido leer las tareas. Se vuelve a intentar solo.');
  let leido = null, semaforo = null;   // la última respuesta buena del servidor, con su hora, y la última lectura buena de GitHub
  const pinta = () => {
    if (!leido) return;
    marco.datos(CIUDAD.lee(leido.respuesta, { ahora: leido.ahora, enlaceTarea: id => TABLERO.enlaceTarea(location, id), enlaceRecursos, nombreJuego, semaforo }));
  };
  const muestra = (respuesta, ahora) => { leido = { respuesta, ahora }; pinta(); };
  // El semáforo va por su lado: la ciudad sale en cuanto contesta el servidor y se vuelve a pintar cuando contesta GitHub
  const github = CIUDAD.github({ fetch: (...a) => fetch(...a), token: () => (LOCAL && LOCAL.getItem('fansof.gestion.githubToken')) || '' });
  async function leeSemaforo() {
    try {
      semaforo = await CIUDAD.conTope(github.semaforo(new Date().toISOString()), TOPE_GITHUB_MS, reloj);
      if (semaforo) pinta();
    } catch (e) { console.warn('La ciudad no ha podido leer el semáforo:', e); }
  }
  const pide = huella => {
    leeSemaforo();
    return CIUDAD.conTope(rpc('gestion_ciudad', { p_token: leerToken(), p_huella: huella }), TOPE_MS, reloj);
  };
  const refresco = CIUDAD.refresco({
    pide, reloj, muestra,
    aLaVista: () => !document.hidden && !pan.hidden && !!vista,
    falla: e => { console.warn('La ciudad no ha podido leer sus datos:', e); leido = null; marco.fallo(porQue(e)); },
  });

  function monta() {
    vista = document.createElement('iframe');
    vista.title = 'La ciudad de las tareas';
    vista.allow = 'fullscreen';
    vista.src = 'ciudad/index.html';
    pan.append(vista);
    if (!document.fullscreenEnabled) return;   // el iPhone no deja poner una página a pantalla completa
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = 'Pantalla completa';
    b.onclick = () => { vista.requestFullscreen().catch(e => console.warn('La ciudad no se ha podido poner a pantalla completa:', e)); };
    pan.append(b);
  }
  function cargar() {
    if (!vista) monta();
    refresco.empieza();
    refresco.cambiaVista();
  }
  function sal() {
    refresco.para();
    marco.olvida();
    leido = semaforo = null;
    pan.replaceChildren();
    vista = null;
  }
  window.addEventListener('message', marco.atiende);
  // «gestion-seccion» llega al cambiar de pestaña: al irse se deja de preguntar, y al volver se sigue
  for (const ev of ['gestion-seccion', 'visibilitychange']) document.addEventListener(ev, refresco.cambiaVista);
  // al recargar, la pestaña se abre antes de que el panel recupere la sesión: con ella se vuelve a preguntar
  document.addEventListener('gestion-abierta', () => { if (!pan.hidden) cargar(); });
  $('salir').addEventListener('click', sal);
  GESTION_NAV.seccion({ id: 'ciudad', pan: PAN, etiqueta: 'Ciudad', orden: 0.7, grupo: 'tablero', cargar });
})();
