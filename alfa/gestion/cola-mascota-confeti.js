// Fans Of · /gestion: el CONFETI de Semaforín (tarea 557). Cuando una tarea llega a Hecho, Semaforín dispara su pistola y la pantalla se llena de
// confeti durante unos segundos. Las partículas (dónde nacen, cómo caen) son cálculo puro con el azar de fuera; `lanza` las pinta en un lienzo
// que tapa la página sin recibir toques y que se quita solo al acabar. Con «reducir movimiento» del sistema no se lanza.
'use strict';
const COLA_MASCOTA_CONFETI = (() => {
  const COLORES = ['#e8312c', '#ffb000', '#22b14c', '#29c5f6', '#ff7a6b', '#ffe14d'];   // los de las luces y alegres; sin lila ni gris
  const CUANTAS = 90, DURA_MS = 2600, GRAVEDAD = 900;   // px/s²

  /** `n` partículas que salen de (x, y) hacia arriba y a la izquierda, en abanico. `azar()` de 0 a 1. */
  function particulas(n, x, y, azar) {
    return Array.from({ length: n }, () => {
      const ang = (-150 + azar() * 110) * Math.PI / 180, vel = 450 + azar() * 550;
      return { x, y, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel, giro: azar() * 6, vgiro: (azar() - 0.5) * 14, color: COLORES[Math.floor(azar() * COLORES.length)], ancho: 5 + azar() * 5 };
    });
  }
  /** Mueve una partícula `dt` segundos: cae con la gravedad, frena un poco con el aire y gira. Devuelve la nueva. */
  function mueve(p, dt) {
    const aire = Math.pow(0.6, dt);
    return { ...p, x: p.x + p.vx * dt, y: p.y + p.vy * dt, vx: p.vx * aire, vy: p.vy * aire + GRAVEDAD * dt, giro: p.giro + p.vgiro * dt };
  }

  /** Lanza el confeti desde el punto (x, y) de la pantalla. */
  function lanza(x, y) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lienzo = document.createElement('canvas'), r = devicePixelRatio || 1;
    lienzo.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:40';
    lienzo.width = innerWidth * r; lienzo.height = innerHeight * r;
    document.body.appendChild(lienzo);
    const g = lienzo.getContext('2d'); g.scale(r, r);
    let ps = particulas(CUANTAS, x, y, Math.random), antes = performance.now();
    const inicio = antes;
    const paso = t => {
      const dt = Math.min(0.05, (t - antes) / 1000); antes = t;
      ps = ps.map(p => mueve(p, dt));
      g.clearRect(0, 0, innerWidth, innerHeight);
      g.globalAlpha = Math.min(1, (DURA_MS - (t - inicio)) / 500);
      for (const p of ps) { g.save(); g.translate(p.x, p.y); g.rotate(p.giro); g.fillStyle = p.color; g.fillRect(-p.ancho / 2, -p.ancho / 4, p.ancho, p.ancho / 2); g.restore(); }
      if (t - inicio < DURA_MS) requestAnimationFrame(paso); else lienzo.remove();
    };
    requestAnimationFrame(paso);
  }

  return { particulas, mueve, lanza, COLORES };
})();
