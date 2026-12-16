// Puertas Giratorias · adaptador · CAPA 2D: lo que va pintado por encima de la escena 3D, en un lienzo transparente del mismo tamaño:
// el bocadillo del primero de la cola (con lo que dice), los letreros de puntos, los billetes, las estrellas, las tarjetas de
// fansof.games que salen en las buenas patadas y el destello rojo de los fallos. La escena 3D le dice dónde cae cada cabeza.
'use strict';
PG.creaCapa2d = lienzo => {
  const g = lienzo.getContext('2d');
  let W = 360, H = 640, dpr = 1;
  const fx = { particulas: [], textos: [], flash: null };

  function ajusta() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = lienzo.clientWidth || 360; H = lienzo.clientHeight || 640;
    lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr);
  }
  function parte(texto, max) {
    const lineas = [''];
    for (const p of texto.split(' ')) {
      const prueba = lineas.at(-1) ? lineas.at(-1) + ' ' + p : p;
      if (g.measureText(prueba).width > max && lineas.at(-1)) lineas.push(p); else lineas[lineas.length - 1] = prueba;
    }
    return lineas;
  }
  // donde: la cabeza en la pantalla ({ x, y } en píxeles CSS) o null si no se ve
  function bocadillo(texto, donde) {
    if (!donde) return;
    const tam = Math.round(Math.max(11, W * 0.03));   // pequeño: que tape poco la escena (Pepins, 16-12)
    g.font = `700 ${tam}px "Baloo 2", sans-serif`;
    const lineas = parte(texto, W * 0.42), an = Math.max(...lineas.map(l => g.measureText(l).width)) + tam * 1.2, al = lineas.length * tam * 1.1 + tam * 0.7;
    const x = PG.limita(donde.x - an / 2, 6, W - an - 6), y = PG.limita(donde.y - al - 16, H * 0.2, H * 0.7);
    g.fillStyle = '#ffffff'; g.strokeStyle = '#1b1420'; g.lineWidth = 2;
    g.beginPath(); g.roundRect(x, y, an, al, 8); g.fill(); g.stroke();
    const px = PG.limita(donde.x, x + 14, x + an - 14);
    g.beginPath(); g.moveTo(px - 8, y + al - 1); g.lineTo(px, y + al + 8); g.lineTo(px + 8, y + al - 1); g.fill();
    g.fillStyle = '#1b1420'; g.textAlign = 'center';
    lineas.forEach((l, i) => g.fillText(l, x + an / 2, y + tam * 1.05 + i * tam * 1.1));
  }
  function letrero(texto, color, tam = 1) {
    fx.textos.push({ texto, color, tam, x: W / 2, y: H * (0.25 + 0.06 * (fx.textos.length % 3)), vida: 1.1 });   // uno debajo de otro si coinciden
  }
  function suelta(n, tipo) {
    for (let i = 0; i < n; i++) {
      fx.particulas.push({ tipo, x: W / 2, y: H * 0.5, vx: (Math.random() - 0.5) * W * 0.9, vy: -H * (0.3 + Math.random() * 0.5), giro: Math.random() * 6, vida: 1.2 + Math.random() * 0.6 });
    }
  }
  function particulas(dt) {
    fx.particulas = fx.particulas.filter(p => (p.vida -= dt) > 0);
    for (const p of fx.particulas) {
      p.vy += H * 1.1 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.giro += dt * 5;
      g.save(); g.translate(p.x, p.y); g.rotate(p.giro);
      if (p.tipo === 'billete') { g.fillStyle = '#3ccf5a'; g.fillRect(-12, -6, 24, 12); g.fillStyle = '#1f7a35'; g.fillRect(-4, -3, 8, 6); }
      else if (p.tipo === 'estrella') { g.fillStyle = '#ffd23f'; g.fillRect(-6, -6, 12, 12); }
      else { g.fillStyle = '#ffffff'; g.fillRect(-34, -14, 68, 28); g.fillStyle = '#e2452f'; g.font = '700 11px "Baloo 2", sans-serif'; g.textAlign = 'center'; g.fillText('fansof.games', 0, 4); }
      g.restore();
    }
  }
  function textos(dt) {
    fx.textos = fx.textos.filter(t => (t.vida -= dt) > 0);
    g.textAlign = 'center'; g.lineWidth = 6; g.strokeStyle = '#1b1420';
    for (const t of fx.textos) {
      g.font = `${Math.round(W * 0.085 * t.tam)}px "Luckiest Guy", sans-serif`;
      const y = t.y - (1.1 - t.vida) * 40;
      g.globalAlpha = Math.min(1, t.vida * 3); g.strokeText(t.texto, t.x, y); g.fillStyle = t.color; g.fillText(t.texto, t.x, y);
    }
    g.globalAlpha = 1;
  }
  const EFECTOS = {
    entra: e => { letrero('+' + e.puntos, '#3ccf5a'); suelta(10, 'billete'); },
    cuela: () => { fx.flash = { color: '226,69,47', t: 0.35 }; letrero(tr('¡SE HA COLADO!'), '#e2452f', 0.8); },
    rebota: e => { letrero('+' + e.puntos, '#ffd23f'); suelta(6, 'estrella'); },
    portazo: () => { fx.flash = { color: '226,69,47', t: 0.3 }; letrero(tr('¡PORTAZO!'), '#e2452f', 0.8); },
    cansado: () => letrero(tr('¡SE HARTA Y SE VA!'), '#ff8a1f', 0.7),
    noPatada: () => letrero(tr('¡A ESE NO!'), '#e2452f', 0.9),
    patada: e => {
      letrero('+' + e.puntos, '#ffd23f', 1.3);
      if (e.rescate) letrero(tr('¡A LA CALLE!'), '#3ccf5a', 1);
      else if (e.derribados.length) letrero(tr('¡PLENO x{n}!', { n: e.derribados.length + 1 }), '#ff8a1f', 1);
      else if (e.bonus) letrero(tr('¡PATADÓN!'), '#ff8a1f', 1);
      suelta(2 + e.derribados.length * 2, 'tarjeta');
    },
  };

  return {
    lienzo,
    ajusta,
    efecto(e) { if (EFECTOS[e.tipo]) EFECTOS[e.tipo](e); },
    // dice: { texto, donde } del bocadillo, o null
    pinta(dt, dice) {
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      if (dice) bocadillo(dice.texto, dice.donde);
      particulas(dt); textos(dt);
      if (fx.flash && (fx.flash.t -= dt) > 0) { g.fillStyle = `rgba(${fx.flash.color},${fx.flash.t})`; g.fillRect(0, 0, W, H); }
    },
  };
};
