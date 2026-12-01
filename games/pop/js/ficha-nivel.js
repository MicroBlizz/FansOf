// Fans of Pop · FICHA DE NIVEL (tarea 447, Pepins 30-11-2026; ADR 253, boceto B «con tu equipo»): tocar un nivel del camino ya no
// entra directo, abre su ficha (nivel, mundo, estrellas, objetivo, tu equipo, ¡JUGAR! y AHORA NO). Además, el camino se coloca en tu
// nivel cada vez que llegas a él, sale el botón MI NIVEL si te alejas, un nivel cerrado avisa de cuál pasar antes y ¡SIGUIENTE! deja
// abierta la ficha del nivel que toca. Todo tras el flag `ficha-nivel`; con él cerrado, el camino de siempre.
// Las decisiones son de js/ficha-nivel-reglas.js; aquí, la ventana y lo que se pinta en el lienzo del camino (js/mapa.js), en un solo
// objeto PP_FICHA que usan mapa.js (alCamino, toca, pintaMapa), pase.js (toma, abreSiguiente) y primeros-pasos-juego.js (siguiente).
'use strict';
const PP_FICHA = (() => {
  const R = PP_FICHA_REGLA, AVISO_S = 1.8;   // lo que dura el aviso de un nivel cerrado
  const estado = { pendiente: false, aviso: null, t: 0 };
  const activa = () => NUCLEO.flag('ficha-nivel', 'Pop: ficha antes de cada nivel, botón MI NIVEL y el camino centrado en tu nivel (tarea 447)', false);

  /* ---------- la ventana ---------- */
  function objetivoHtml(ob) {
    const et = `<span class="pp-ficha-et">${tr('OBJETIVO')}</span>`;
    if (ob.tipo === 'duelo') return et + `<b>${tr('Duelo contra {n}', { n: tr(ppSlimeDe(ob.rival).nombre) })}</b><em class="pp-ficha-chica">${tr('¡Pierde quien haga pop en la última!')}</em>`;
    return et + `<b>${tr('Haz pop en todas las burbujas')}</b><em>${tr('en {n} toques', { n: ob.toques })}</em>`
      + (ob.amigo ? `<span class="pp-ficha-amigo">${tr('¡Y rescata al amigo atrapado!')}</span>` : '');
  }
  // tu equipo en ese nivel, solo si actúa: en los duelos sin el flag `companeros` y en Pesadilla (si descansan) no sale
  function equipo(ids) {
    if (!ids.length) return null;
    const caja = document.createElement('div'), fila = document.createElement('div');
    caja.className = 'pp-ficha-equipo'; fila.className = 'pp-ficha-fila';
    caja.innerHTML = `<span class="pp-ficha-et pp-ficha-et-eq">${tr('Tu equipo')}</span>`;
    for (const id of ids) fila.appendChild(ppCompMini(id, 68));
    caja.appendChild(fila);
    return caja;
  }
  const equipoQueActua = d => ((d.nim && !ppCompanerosActivo()) || (d.lo && ppHabDescansan()) ? [] : ppEquipoNivel(d).filter(Boolean));
  function ventana(g, dif) {
    const d = ppNivel(g, dif), ids = equipoQueActua(d), est = ppEstDe(dif)[g] || 0;
    const extra = ppRachaToques() + (ids.includes('nubecita') ? ppFxDe('nubecita').extra : 0);   // como ppMargenAlEmpezar (js/partida.js)
    const ob = R.objetivo(d, !dif && g === PP_P.nivel, extra);
    const t = ppAbre(`<h2>${ppTituloNivel(d, g, dif)}</h2><p class="pp-sub pp-ficha-mundo">${tr(PP_MUNDOS[d.mundo].nombre)}</p>`
      + ppEstrellasHtml(est) + `<div class="pp-ficha-obj">${objetivoHtml(ob)}</div>`);
    t.classList.add('pp-ficha');
    const eq = equipo(ids);
    if (eq) t.appendChild(eq);
    t.appendChild(ppBoton(tr('¡JUGAR!'), 'pp-btn', () => { ppCierra(); ppEntra(g, dif); }));
    t.appendChild(ppBoton(tr('AHORA NO'), 'pp-btn2 pp-azul', ppCierra));
  }

  /* ---------- lo que se engancha al camino ---------- */
  // al llegar al camino (ppIrA): la cámara vuelve a tu nivel
  function alCamino() { if (activa()) PP_MAPA.cam = null; }
  // tocar la burbuja de un nivel (ppMapaArriba): con el flag, su ficha o el aviso de cerrado; sin él, se entra directo como siempre
  function toca(nd) {
    if (!activa()) { play('ppNodo'); ppEntra(nd.g, nd.dif); return; }
    if (nd.cerrado) { play('ppDano'); estado.aviso = { i: nd.i, desde: estado.t }; return; }
    play('ppNodo'); ventana(nd.g, nd.dif);
  }
  // ¡SIGUIENTE! tras ganar: al camino, con la ficha del nivel que toca pendiente
  function siguiente() { estado.pendiente = activa(); ppAlCamino(); }
  // ppAlLlegarAlCamino la recoge al llegar, y se gasta aunque salga antes otra cosa, para que no aparezca más tarde
  function toma() { const hay = estado.pendiente; estado.pendiente = false; return hay; }
  // la ficha del nivel que toca en el mundo que se ve; false si ese mundo ya está acabado (tras un jefe manda su ¡VAMOS!)
  function abreSiguiente() {
    const m = PP_MAPA.m, dif = PP_MAPA.dif;
    if (m === null) return false;
    const i = R.tras(ppVaPor(m, dif), PP_MUNDOS[m].niveles);
    if (i === null) return false;
    ventana(ppInicioMundo(m) + i, dif);
    return true;
  }

  /* ---------- en el lienzo del camino (ppPintaMapa) ---------- */
  // el botón MI NIVEL, centrado sobre la barra de abajo, con su flechita hacia donde queda tu nivel
  function botonMiNivel(c, lado, tuyo, y) {
    const w = 250, h = 66, x = 270;
    c.save();
    c.fillStyle = '#11807a'; c.beginPath(); c.roundRect(x - w / 2, y - h / 2 + 6, w, h, 33); c.fill();
    const gr = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); gr.addColorStop(0, '#8eeee4'); gr.addColorStop(1, '#22b8b0');
    c.fillStyle = gr; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, 33); c.fill();
    c.lineWidth = 3; c.strokeStyle = '#11807a'; c.stroke();
    ppTexto(c, tr('MI NIVEL'), x - 20, y + 1, 32, '#fff', 'center', '#11807a');
    const fx = x + 86, s = lado === 'arriba' ? -1 : 1;
    c.beginPath(); c.moveTo(fx - 11, y - 6 * s); c.lineTo(fx + 11, y - 6 * s); c.lineTo(fx, y + 8 * s); c.closePath();
    c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#11807a'; c.stroke();
    c.restore();
    PP_BOTONES_MAPA.push({ caja: [x - w / 2, y - h / 2, w, h], f: () => { PP_MAPA.obj = tuyo; } });
  }
  // el aviso de un nivel cerrado: un cartelito encima de su burbuja, que tiembla al salir y se va solo
  function pintaAviso(c, t, tuyo) {
    const a = estado.aviso;
    if (!a) return;
    const pasa = t - a.desde;
    if (pasa > AVISO_S || pasa < 0) { estado.aviso = null; return; }
    const [nx, ny] = ppNivelPos(a.i), tiembla = pasa < 0.3 ? Math.sin(pasa * 60) * 6 : 0, x = clamp(nx, 180, 360) + tiembla, y = ny - 92;
    c.save(); c.globalAlpha = Math.min(1, (AVISO_S - pasa) * 3);
    c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x - 170, y - 30, 340, 60, 30); c.fill();
    c.lineWidth = 4; c.strokeStyle = '#ff6ec7'; c.stroke();
    ppTexto(c, tr('Antes, pasa el nivel {n}', { n: tuyo + 1 }), x, y + 1, 28, '#c43a84', 'center', '#fff');
    c.restore();
  }
  // i: { m, inicio, va, N, abajo (donde empieza la barra de abajo) }
  function pintaMapa(c, t, i) {
    estado.t = t;
    if (!activa()) return;
    const tuyo = R.tuNivel(i.va, i.N);
    pintaAviso(c, t, i.inicio + tuyo);
    const lado = R.miNivel(ppNivelPos(tuyo)[1], ppDifAbierto(i.m) ? 200 : 140, i.abajo);
    if (lado) botonMiNivel(c, lado, tuyo, i.abajo - 50);
  }
  return Object.freeze({ estado, activa, alCamino, toca, siguiente, toma, abreSiguiente, pintaMapa });
})();
