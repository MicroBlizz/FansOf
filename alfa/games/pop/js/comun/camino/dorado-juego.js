// Fans of Pop · NIVEL DORADO SORPRESA en el juego (tarea 966, ADR 459): qué nivel está dorado hoy, su cobro al ganarlo, y lo que se ve en
// el camino (el aura y el cartel «x2» de su burbuja y el botón que lleva a él). Las reglas, en js/comun/camino/dorado-reglas.js.
// De momento solo en la alfa y en localhost (ppEsPruebas). SAVE.dorado: lo de hoy; SAVE.devDorado: el día forzado desde el panel DEV.
'use strict';
const PP_DORADO = (() => {
  // los niveles fáciles ganados, del primero al último
  function ganados() {
    const lista = [];
    for (let m = 0; m <= ppMundoActual() && m < PP_MUNDOS.length; m++) {
      const ini = ppInicioMundo(m);
      for (let g = ini; g < ini + ppVaPor(m, 0); g++) lista.push({ g, jefe: ppEsJefe(g), dificil: ppEsDificil(g, 0) });
    }
    return lista;
  }
  const sigueGanado = g => { const [m, l] = ppMundoDe(g); return ppVaPor(m, 0) >= l; };   // tras «empezar de nuevo» puede no estarlo
  // el dorado de hoy sin cobrar, o null
  function hoy() {
    if (!ppEsPruebas() || !PP_P) return null;
    const dia = ppHoy(), e = PP_DORADO_R.delDia(SAVE.dorado, dia, () => PP_DORADO_R.candidatos(ganados()), SAVE.devDorado === dia);
    if (!e || e.cobrado) return null;
    if (e !== SAVE.dorado) { SAVE.dorado = e; ppGuarda(); }
    return sigueGanado(e.g) ? e : null;
  }
  const es = (g, dif) => { if (dif) return false; const e = hoy(); return !!e && e.g === g; };
  // al ganar un nivel (ppSalaHecha): si era el dorado, el doble al monedero y al premio de la victoria
  function alGanar(T) {
    if (!es(T.d.g, T.d.dif)) return;
    const monedas = PP_DORADO_R.premio(T.estrellas, PP_CFG.monedas);
    SAVE.dorado = { ...SAVE.dorado, cobrado: true };
    T.premio.monedas += monedas; T.premio.dorado = monedas;
    SAVE.monedas += monedas; ppGuarda();
  }
  // panel DEV: hoy sale, aunque no tocara o ya se hubiera cobrado
  function fuerza() {
    SAVE.devDorado = ppHoy(); SAVE.dorado = null; ppGuarda();
    return hoy() ? '' : tr('Hacen falta 3 niveles normales ganados');
  }

  /* ---------- en el lienzo del camino ---------- */
  // detrás de la burbuja: un halo y rayos dorados que giran
  function detras(c, x, y, r, t) {
    c.save(); c.translate(x, y);
    const halo = c.createRadialGradient(0, 0, r * 0.6, 0, 0, r * 1.9);
    halo.addColorStop(0, 'rgba(255,214,64,0.95)'); halo.addColorStop(1, 'rgba(255,214,64,0)');
    c.fillStyle = halo; c.beginPath(); c.arc(0, 0, r * 1.9, 0, Math.PI * 2); c.fill();
    c.rotate(t * 0.6); c.fillStyle = 'rgba(255,236,140,0.85)';
    for (let k = 0; k < 10; k++) { c.rotate(Math.PI / 5); c.beginPath(); c.moveTo(0, 0); c.lineTo(-r * 0.2, -r * 1.75); c.lineTo(r * 0.2, -r * 1.75); c.closePath(); c.fill(); }
    c.restore();
  }
  function destello(c, x, y, s) {
    c.beginPath(); c.moveTo(x, y - s); c.quadraticCurveTo(x, y, x + s, y); c.quadraticCurveTo(x, y, x, y + s);
    c.quadraticCurveTo(x, y, x - s, y); c.quadraticCurveTo(x, y, x, y - s); c.fill();
  }
  // delante: el aro dorado, tres destellos y el cartel «x2» al lado
  function delante(c, x, y, r, t) {
    c.save();
    c.lineWidth = 9; c.strokeStyle = '#e8a200'; c.beginPath(); c.arc(x, y, r + 4, 0, Math.PI * 2); c.stroke();
    c.lineWidth = 4; c.strokeStyle = '#ffe36a'; c.beginPath(); c.arc(x, y, r + 4, 0, Math.PI * 2); c.stroke();
    c.fillStyle = '#fff';
    [[-r, -r * 0.7], [r * 0.95, r * 0.35], [-r * 0.6, r * 0.95]].forEach(([dx, dy], k) => destello(c, x + dx, y + dy, 6 + 8 * Math.abs(Math.sin(t * 3 + k * 2))));
    const px = x + r + 22, py = y - r * 0.55, s = 1 + Math.sin(t * 5) * 0.07;
    c.translate(px, py); c.rotate(0.16); c.scale(s, s);
    c.fillStyle = '#ff5a5f'; c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 27, 0, Math.PI * 2); c.stroke(); c.fill();
    ppTexto(c, 'x2', 0, 2, 32, '#fff', 'center', '#a3161c');
    c.restore();
  }
  // lleva la cámara al nivel dorado, cambiando de mundo o de modo si hace falta
  function ve(g) {
    const [m, l] = ppMundoDe(g), i = Math.max(0, l - 2);   // la cámara, un nivel por debajo
    PP_CARGA.cuando(PP_CARGA.deMundo(m), () => {
      if (PP_MAPA.m !== m || PP_MAPA.dif) { ppMapaVer(m, 0); PP_MAPA.cam = i; }
      PP_MAPA.obj = i;
    });
  }
  let estrella = null;   // la estrella de Yoshi (ic-dorado), pedida la primera vez que sale el botón
  function pintaEstrella(c, x, y, lado) {
    if (!estrella) { estrella = new Image(); estrella.src = ppDibujoRuta('ic-dorado'); }
    if (estrella.complete && estrella.naturalWidth) c.drawImage(estrella, x - lado / 2, y - lado / 2, lado, lado);
  }
  // el botón dorado bajo el título: dice que hoy hay nivel dorado y lleva a él
  function chip(c, y, t, cx = ppCamino().cx, escala = 1) {
    const e = hoy();
    if (!e) return;
    const w = 270, h = 52, x0 = cx - w / 2, s = (1 + Math.sin(t * 4) * 0.03) * escala;
    c.save(); c.translate(cx, y); c.scale(s, s); c.translate(-cx, -y);
    const gr = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); gr.addColorStop(0, '#ffe870'); gr.addColorStop(1, '#ffb400');
    c.fillStyle = gr; c.strokeStyle = '#b56a00'; c.lineWidth = 4; c.beginPath(); c.roundRect(x0, y - h / 2, w, h, h / 2); c.fill(); c.stroke();
    pintaEstrella(c, x0 + 12, y, 62); pintaEstrella(c, x0 + w - 12, y, 62);
    ppTexto(c, tr('¡NIVEL DORADO!'), cx, y + 2, 27, '#fff', 'center', '#8a4b00');
    c.restore();
    PP_BOTONES_MAPA.push({ caja: [cx - (w * escala) / 2, y - (h * escala) / 2, w * escala, h * escala], f: () => ve(e.g) });
    ppTutorial('dorado');
  }
  return Object.freeze({ hoy, es, alGanar, fuerza, detras, delante, chip });
})();
