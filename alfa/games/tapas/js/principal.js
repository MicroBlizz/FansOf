// Fans Of Tapas · PRINCIPAL: la composición. Crea la escena, el pez, la comida, el sonido y las pantallas, y enseña la portada. Es el único
// archivo que conoce todas las piezas. Prototipo solo para la alfa (tarea 1025): fuera de ella y del modo desarrollo enseña un aviso.
'use strict';
FT.creaTodo = raiz => {
  const LARGO = 6.6, R = AJUSTES.reglas, reloj = { t: 0 };   // LARGO del pez; reloj: los segundos que lleva la página en marcha
  const taller = FT.creaTaller(raiz.querySelector('#ft-lienzo')), { sc } = taller;
  const camara = FT.creaCamara(taller, { raiz, capa: raiz.querySelector('#ft-capa') });
  FT.creaMesa(taller);
  const deco = FT.creaDecorado(taller), espina = FT.creaEspina(LARGO), malla = FT.creaBoqueron(taller, espina, LARGO);
  const cuchillo = FT.creaCuchillo(FT.creaFormaCuchillo(taller), reloj), particulas = FT.creaParticulas(taller, reloj), ingredientes = FT.creaIngredientes(taller);
  const trocea = medidas => FT.creaTrozos({ sc, camara, ingredientes }, medidas);
  return FT.creaJuego({
    R, L: LARGO, reloj, camara, espina, cuchillo, particulas, raiz,
    postura: FT.creaPostura(reloj),
    pez: FT.creaMovimientoPez({ pez: malla, espina, esquiva: FT.creaEsquiva(malla, cuchillo), L: LARGO }),
    vuelo: FT.creaVuelo(sc, ingredientes),
    decorado: FT.creaCorteDecorado(deco, trocea({ veces: 5, espera: 4.5, empuje: 1.5 }), reloj),
    gracia: FT.creaGracia(taller, malla, trocea({ veces: 12, espera: Infinity, empuje: 0.75, tope: 70 }), FT.creaGuarnicion(taller)),
    platos: FT.creaCapaPlatos(camara.hc, camara.tam, taller.R.domElement),
    recortes: FT.creaRecortes(FT.creaFiguras(), camara.tam),
    capa: FT.creaCapa(camara.hc, camara.tam, R),
    sonido: FT.creaSonido(n => NUCLEO.ruta(`./audio/${n}.mp3`), R.pulso),
    pantallas: FT.creaPantallas(raiz, FT.creaObjetos()),
    almacen: FT.creaAlmacenLocal(AJUSTES.guardado, () => localStorage),
  });
};
FT.hay3d = () => !!document.createElement('canvas').getContext('webgl');

FT.arranca = async () => {
  const raiz = document.getElementById('ft-escenario'), menu = raiz.querySelector('#ft-menu');
  const soloDice = texto => { menu.replaceChildren(Object.assign(document.createElement('p'), { textContent: texto })); };
  try {
    if (!NUCLEO.alfa && !NUCLEO.desarrollo) return soloDice(tr('Este prototipo está en obras. Vuelve pronto.'));
    if (!FT.hay3d()) return soloDice(tr('Tu navegador no puede enseñar gráficos 3D. Prueba con otro navegador.'));
    await document.fonts.load('700 20px "Oleo Script"');   // la servilleta y los letreros se pintan con ella
    const juego = FT.creaTodo(raiz);
    window.enPartida = () => juego.enPartida;   // core pregunta con este nombre si se está jugando
    if (NUCLEO.desarrollo) FT.dev = juego;      // solo en local: para que las pruebas lean la partida
    juego.arranca();
    raiz.querySelector('#ft-jugar').disabled = false;
  } catch (e) {
    console.error(e); soloDice(tr('Algo ha fallado al preparar el juego. Recarga la página.'));
  } finally {
    NUCLEO.listo();   // la splash de core espera a esto para irse
  }
};
FT.arranca();
