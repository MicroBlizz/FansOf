// Puertas Giratorias · PRINCIPAL: la composición. Crea la escena, las pantallas, el almacén del récord y el bucle de la partida, y
// enseña la portada. Es el único archivo que conoce todas las piezas. Prototipo solo para la alfa (tarea 881): fuera de la alfa y del
// modo desarrollo no arranca y enseña un aviso.
'use strict';
PG.abierto = () => !!(NUCLEO.alfa || NUCLEO.desarrollo);

PG.quitaCarga = () => {
  const carga = document.getElementById('pg-carga');
  if (carga) carga.remove();
  NUCLEO.listo();   // la splash de core espera a esto para irse
};

PG.hay3d = () => {
  try { return !!document.createElement('canvas').getContext('webgl'); } catch (e) { return false; }   // algunos navegadores lanzan en vez de devolver null
};

PG.arranca = () => {
  const raiz = document.getElementById('pg-escenario');
  if (!PG.abierto()) {   // la release: el prototipo no se enseña todavía
    raiz.querySelector('#pg-menu').replaceChildren(Object.assign(document.createElement('p'), { className: 'pg-sub', textContent: tr('Este prototipo está en obras. Vuelve pronto.') }));
    return PG.quitaCarga();
  }
  if (!PG.hay3d()) {   // sin WebGL no hay escena: se dice claro y no se queda colgada la pantalla de carga
    raiz.querySelector('#pg-menu').replaceChildren(Object.assign(document.createElement('p'), { className: 'pg-sub', textContent: tr('Tu navegador no puede enseñar gráficos 3D. Prueba con otro navegador.') }));
    return PG.quitaCarga();
  }
  const juego = PG.creaJuego({
    raiz,
    escena: PG.creaEscena(raiz.querySelector('#pg-lienzo'), PG.creaCapa2d(raiz.querySelector('#pg-capa'))),
    pantallas: PG.creaPantallas({ raiz, web: AJUSTES.web }),
    almacen: PG.creaAlmacenLocal(AJUSTES.guardado, localStorage),
    reglas: AJUSTES.reglas,
  });
  window.enPartida = () => juego.enPartida;   // core pregunta con este nombre si se está jugando
  if (NUCLEO.desarrollo) PG.dev = { get partida() { return juego.partida; } };   // solo en local: para que las pruebas lean la partida
  juego.inicio();
  PG.quitaCarga();
};
PG.arranca();
