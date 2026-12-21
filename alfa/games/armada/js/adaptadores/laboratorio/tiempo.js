// Fans of Armada · adaptador · el TIEMPO del laboratorio (tarea 903): reproduce un turno ya calculado como AR.animacion, pero con su barra
// de mandos: pausa, paso a paso (un cuadro del turno), velocidad ×0,25 / ×1 / ×4 y repetir el último turno (el combate no tiene azar: se
// ve exactamente lo mismo). Las cuentas son de AR.reloj; aquí solo van el fotograma del navegador y los botones.
//   AR.labTiempo.monta(ui, { repite, montaje, reinicia, trampas, limpia })  →  { reproduce(resultado, cfg, duracion, pinta, alAcabar), corta(), muestra(si, puedeRepetir, vistaLimpia), pausado() }
//   (corta: suelta el turno que se reproduce sin avisar de que acaba; MONTAJE vuelve al montaje, REINICIAR empieza otra vez el mismo
//   combate, TRAMPAS abre su panel y VISTA LIMPIA deja los modelos solos)
'use strict';
AR.labTiempo = (() => {
  const T = () => AR.TEXTOS.laboratorio.tiempo;
  function boton(texto, pulsa) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ar-boton ar-secundario';
    b.textContent = texto;
    b.addEventListener('click', pulsa);
    return b;
  }
  const rotuloVelocidad = v => `×${String(v).replace('.', ',')}`;

  function monta(ui, al) {
    const R = AR.reloj;
    let estado = R.nuevo(1);
    let turno = null;    // { resultado, cfg, duracion, pinta, alAcabar } del que se reproduce, o null si no hay ninguno en marcha
    let marcha = 0;      // el fotograma pedido (0: ninguno)
    let antes = null;    // la hora del fotograma anterior

    const barra = document.createElement('nav');
    barra.className = 'ar-lab-tiempo';
    barra.hidden = true;
    const pausa = boton(tr(T().pausa), () => (estado.pausado ? sigue() : para()));
    const atras = boton(tr(T().atras), () => mueve(-1));
    const paso = boton(tr(T().paso), () => mueve(1));
    const velocidades = R.VELOCIDADES.map(v => boton(rotuloVelocidad(v), () => {
      estado = R.velocidad(estado, v);
      pinta();
    }));
    const repetir = boton(tr(T().repetir), () => al.repite());
    const montaje = boton(tr(AR.TEXTOS.laboratorio.montaje), () => al.montaje());
    const reiniciar = boton(tr(T().reiniciar), () => al.reinicia());
    const trampas = boton(tr(T().trampas), () => al.trampas());
    const limpia = boton(tr(AR.TEXTOS.laboratorio.limpia), () => marcaLimpia(al.limpia()));
    function marcaLimpia(si) {
      limpia.classList.toggle('ar-pulsado', si);
      limpia.setAttribute('aria-pressed', String(si));
    }
    barra.append(pausa, atras, paso, ...velocidades, repetir, reiniciar, trampas, limpia, montaje);
    ui.append(barra);

    // los botones según el estado: pausa o seguir, la velocidad elegida pulsada, y paso a paso solo con un turno en marcha
    function pinta() {
      pausa.textContent = tr(estado.pausado ? T().sigue : T().pausa);
      pausa.classList.toggle('ar-pulsado', estado.pausado);
      velocidades.forEach((b, i) => b.classList.toggle('ar-pulsado', R.VELOCIDADES[i] === estado.velocidad));
      [pausa, atras, paso].forEach(b => { b.disabled = !turno; });
    }
    function dibuja() {
      turno.pinta(AR.animacion.vistaEn(turno.resultado, turno.cfg.turno, turno.cfg.mapa, estado.f));
    }
    // el turno se acaba: se suelta y se avisa una sola vez
    function acaba() {
      const t = turno;
      turno = null;
      pinta();
      t.alAcabar();
    }
    function fotograma(ahora) {
      marcha = 0;
      if (!turno) return;
      estado = R.avanza(estado, antes === null ? 0 : ahora - antes, turno.duracion);
      antes = ahora;
      dibuja();
      if (R.acabado(estado)) acaba();
      else if (!estado.pausado) marcha = requestAnimationFrame(fotograma);
    }
    function arranca() {
      antes = null;
      if (!marcha) marcha = requestAnimationFrame(fotograma);
    }
    function para() {
      estado = R.pausa(estado, true);
      pinta();
    }
    function sigue() {
      estado = R.pausa(estado, false);
      pinta();
      if (turno) arranca();
    }
    // un cuadro adelante o atrás, en pausa
    function mueve(sentido) {
      if (!turno) return;
      estado = R.paso(estado, sentido);
      pinta();
      dibuja();
      if (R.acabado(estado)) acaba();
    }
    // reproduce el turno desde el principio, con la velocidad y la pausa que haya (en pausa, se ve su primer cuadro)
    function reproduce(resultado, cfg, duracion, pintaVista, alAcabar) {
      turno = { resultado, cfg, duracion, pinta: pintaVista, alAcabar };
      estado = { ...R.nuevo(resultado.cuadros.length), velocidad: estado.velocidad, pausado: estado.pausado };
      pinta();
      dibuja();
      if (!estado.pausado) arranca();
    }
    function muestra(si, puedeRepetir, vistaLimpia = false) {
      barra.hidden = !si;
      marcaLimpia(vistaLimpia);
      repetir.disabled = !puedeRepetir;
      pinta();
    }
    function corta() {
      turno = null;
      pinta();
    }
    return { reproduce, corta, muestra, pausado: () => Boolean(turno) && estado.pausado };
  }
  return Object.freeze({ monta, rotuloVelocidad });
})();
