// Fans Of Tapas · PRINCIPAL: la composición. Crea la escena, el pez, la comida, el sonido y las pantallas, y enseña la portada. Es el único
// archivo que conoce todas las piezas. Prototipo (tarea 1025).
'use strict';
// lo guardado se crea nada más cargar, antes de cualquier espera: core lee SAVE para subirlo a la cuenta (core/js/sistema/ligero.js)
FT.almacen = FT.creaAlmacenLocal(AJUSTES.guardado, () => localStorage, (datos, nuevo) => {
  window.SAVE = datos;
  if (nuevo) CUENTA.cambio();
});
FT.creaTodo = raiz => {
  const LARGO = 6.6, R = AJUSTES.reglas, reloj = { t: 0 };   // LARGO del pez; reloj: los segundos que lleva la página en marcha
  const taller = FT.creaTaller(raiz.querySelector('#ft-lienzo')), { sc } = taller;
  const espejo = !!(NUCLEO.alfa || NUCLEO.desarrollo);   // la barra en espejo y los dibujos nuevos, a prueba: solo la alfa y el modo desarrollo (tareas 1047, 1051 y 1061)
  raiz.classList.toggle('ft-horizontal', espejo);   // css/horizontal.css
  const camara = FT.creaCamara(taller, { raiz, capa: raiz.querySelector('#ft-capa'), grande: espejo });
  FT.creaMesa(taller);
  const obrador = espejo ? FT.creaObrador(taller) : null;
  const deco = obrador ? FT.creaDecoradoNuevo(taller, obrador) : FT.creaDecorado(taller), espina = FT.creaEspina(LARGO), malla = FT.creaBoqueron(taller, espina, LARGO, obrador ? FT.creaCastanuelaNueva(obrador) : undefined);
  const cuchillo = FT.creaCuchillo(FT.creaFormaCuchillo(taller), reloj), particulas = FT.creaParticulas(taller, reloj, obrador && FT.creaPompas(taller)), ingredientes = FT.creaIngredientes(taller, obrador);
  const trocea = medidas => FT.creaTrozos({ sc, camara, ingredientes }, medidas);
  const objetos = FT.creaObjetos(), almacen = FT.almacen, marca = raiz.querySelector('#ft-marca');
  const ranking = FT.creaRanking(CUENTA, almacen), logos = FT.creaLogos(objetos);
  return FT.creaJuego({
    espejo,
    ranking, resenas: FT.creaResenas(raiz, { ranking, logos, almacen }),
    rendicion: FT.creaRendicion(taller, { espina, cuchillo }),
    R, L: LARGO, reloj, camara, espina, cuchillo, particulas, raiz,
    postura: FT.creaPostura(reloj),
    pez: FT.creaMovimientoPez({ pez: malla, espina, esquiva: FT.creaEsquiva(malla, cuchillo), L: LARGO }),
    vuelo: FT.creaVuelo(sc, ingredientes),
    decorado: FT.creaCorteDecorado(deco, trocea({ veces: 5, espera: 4.5, empuje: 1.5 }), reloj),
    gracia: FT.creaGracia(taller, malla, trocea({ veces: 12, espera: Infinity, empuje: 1.3, tope: 70, ensena: 0.95 }), FT.creaGuarnicion(taller), espejo),
    platos: FT.creaCapaPlatos(camara.hc, camara.tam, taller.R.domElement),
    recortes: obrador ? FT.creaRecortes(FT.creaBailaoras(), camara.tam, FT.creaBailaores()) : FT.creaRecortes(FT.creaFiguras(), camara.tam),
    capa: FT.creaCapa(camara.hc, camara.tam, R, () => marca.offsetLeft + marca.offsetWidth, espejo),
    sonido: FT.creaSonido(n => NUCLEO.ruta(`./audio/${n}.mp3`), R.pulso),
    pantallas: FT.creaPantallas(raiz, objetos, logos), almacen,
  });
};
FT.hay3d = () => !!document.createElement('canvas').getContext('webgl');

FT.arranca = async () => {
  const raiz = document.getElementById('ft-escenario'), menu = raiz.querySelector('#ft-menu');
  const soloDice = texto => { menu.replaceChildren(Object.assign(document.createElement('p'), { textContent: texto })); };
  try {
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
