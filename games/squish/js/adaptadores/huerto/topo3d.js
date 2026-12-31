// Fans of Squish · adaptador · huerto · TOPO en 3D: su cuerpo, sus seis caras (img/topo.webp) y el montón donde duerme. Lo mueve aplicacion/topo.js.
'use strict';
SQ.creaTopo3d = (escena, caras) => {
  const CARAS = ['dormido', 'susto', 'loco', 'base', 'feliz', 'apre'], b = escena.cuerpo('topo', 1.4, 2), g = b.cv.getContext('2d'), monton = escena.trasto('topera');
  let puesta = '';
  function cara(c) {
    if (c === puesta) return;
    puesta = c;
    g.clearRect(0, 0, 384, 384); g.drawImage(caras, CARAS.indexOf(c) * 320, 0, 320, 320, 0, 0, 384, 384);
    b.tx.needsUpdate = true;
  }
  b.ve(false); monton.visible = false;
  return {
    grupo: b.g,
    pinta(u, dt, tau) {
      const ve = !!u && u.ve;
      b.ve(ve); monton.visible = !!u && !!u.casa && u.casaSeVe !== false;
      if (monton.visible) { const [x, y, s] = u.casa; monton.position.set(x, 0, y + 0.05 * s); monton.scale.setScalar(s); }
      if (!ve) return;
      cara(u.cara);
      b.pon(u.x, u.y, 0);
      b.huesos({ dt, tau, alza: 0, mira: [0, 0], mimo: 0, lado: 0, vx: 0, vy: 0, cx: u.x, cy: u.y, fase: 1, s: Math.max(0.001, u.s), sy: u.sy, gy: u.gy, bota: u.bota, tiembla: u.tiembla, baila: u.risa > 0 });
    },
  };
};
