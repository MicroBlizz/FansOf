// Fans of Armada · adaptador · las MINIATURAS dibujadas de las listas del banco que no son piezas: técnica, cámara, escudo y arcos.
// Cada una es un dibujo pequeño en 2D de lo que cambia la opción (una nave vista desde arriba con su escudo, su arco o su técnica).
'use strict';
AR.miniaturasBanco = (() => {
  const LADO = 48;
  const C = { casco: '#9aa7bd', claro: '#d6deea', oscuro: '#4a5468', escudo: '#58d6ff', arco: '#ffcf4a', borde: '#1c2233' };
  // una nave vista desde arriba, con la proa a la derecha, centrada en (x, y) y de largo l
  function nave(c, x, y, l, color = C.casco) {
    c.beginPath();
    c.moveTo(x + l / 2, y);
    c.lineTo(x + l * 0.2, y - l * 0.2);
    c.lineTo(x - l / 2, y - l * 0.18);
    c.lineTo(x - l / 2, y + l * 0.18);
    c.lineTo(x + l * 0.2, y + l * 0.2);
    c.closePath();
    c.fillStyle = color;
    c.fill();
    c.strokeStyle = C.borde;
    c.lineWidth = 1.5;
    c.stroke();
  }
  function aro(c, rx, ry, desde = 0, hasta = Math.PI * 2) {
    c.beginPath();
    c.ellipse(24, 24, rx, ry, 0, desde, hasta);
    c.strokeStyle = C.escudo;
    c.lineWidth = 2.5;
    c.stroke();
  }
  const DIBUJOS = {
    tecnica: {
      liso: c => nave(c, 24, 24, 36),
      lonchas: c => { for (let i = 0; i < 6; i++) { c.globalAlpha = 0.4 + i * 0.1; nave(c, 24, 30 - i * 2.4, 36, i === 5 ? C.claro : C.casco); } },
      cubos: c => { nave(c, 24, 24, 36); c.fillStyle = C.oscuro; for (let x = 8; x < 42; x += 6) for (let y = 18; y < 32; y += 6) c.fillRect(x, y, 1, 1); c.strokeStyle = C.oscuro; c.lineWidth = 1; for (let x = 9; x < 42; x += 6) { c.beginPath(); c.moveTo(x, 18); c.lineTo(x, 31); c.stroke(); } },
      modelo: c => { const g = c.createLinearGradient(0, 14, 0, 34); g.addColorStop(0, C.claro); g.addColorStop(1, C.oscuro); nave(c, 24, 24, 38, g); c.fillStyle = C.escudo; c.fillRect(20, 22, 6, 4); },
      todas: c => { for (const [x, y] of [[13, 13], [35, 13], [13, 35], [35, 35]]) nave(c, x, y, 18); },
    },
    camara: {
      tactica: c => { nave(c, 14, 16, 14); nave(c, 34, 32, 14, C.oscuro); },
      cerca: c => nave(c, 24, 24, 46),
    },
    escudo: {
      pompa: c => { nave(c, 24, 24, 28); aro(c, 21, 13); },
      sectores: c => { nave(c, 24, 24, 28); for (let i = 0; i < 4; i++) aro(c, 21, 13, i * Math.PI / 2 + 0.12, (i + 1) * Math.PI / 2 - 0.12); },
      apagado: c => nave(c, 24, 24, 28),
    },
    arcos: {
      si: c => { c.beginPath(); c.moveTo(20, 24); c.arc(20, 24, 24, -0.7, 0.7); c.closePath(); c.fillStyle = 'rgba(255, 207, 74, 0.35)'; c.fill(); c.strokeStyle = C.arco; c.lineWidth = 1.5; c.stroke(); nave(c, 18, 24, 24); },
      no: c => nave(c, 18, 24, 24),
    },
  };
  const hechas = new Map();
  // la imagen (dataURL) de la opción `id` de la lista `grupo`; null si no tiene dibujo
  function de(grupo, id) {
    const dibujo = DIBUJOS[grupo] && DIBUJOS[grupo][id];
    if (!dibujo) return null;
    const clave = `${grupo}.${id}`;
    if (!hechas.has(clave)) {
      const l = document.createElement('canvas');
      l.width = l.height = LADO;
      dibujo(l.getContext('2d'));
      hechas.set(clave, l.toDataURL());
    }
    return hechas.get(clave);
  }
  // el hueco vacío: un recuadro a trazos
  function vacio() {
    if (!hechas.has('vacio')) {
      const l = document.createElement('canvas');
      l.width = l.height = LADO;
      const c = l.getContext('2d');
      c.setLineDash([4, 4]);
      c.strokeStyle = C.casco;
      c.lineWidth = 2;
      c.strokeRect(10, 10, 28, 28);
      hechas.set('vacio', l.toDataURL());
    }
    return hechas.get('vacio');
  }
  return { de, vacio, grupos: Object.fromEntries(Object.entries(DIBUJOS).map(([g, d]) => [g, Object.keys(d)])) };
})();
