// Fans of Squish · aplicación · TOPO: el minero dormilón. Duerme en su rincón o, si hay agujeros, asoma por ellos y se burla. Aquí solo están
// sus datos (dónde está, qué cara pone); lo dibuja adaptadores/huerto/topo.js.
'use strict';
(() => {
  const ENTRA = 0.16, SALE = 0.30, CELDA = 0.50;
  const sitioDe = (E, q) => (q ? [E.OX + q[1] + 0.5, E.OY + q[0] + 0.62, CELDA] : SQ.rincon(E));
  SQ.creaTopo = E => {
    const donde = E.puzle.agujeros ? SQ.dondeTopo(E.puzle, SQ.puestos()) : null, [x, y, tam] = sitioDe(E, donde);
    return { x, y, tam, s: tam, sy: 1, gy: 0, bota: 0, cara: donde ? 'base' : 'dormido', tiembla: false, ve: true, donde: String(donde), cambia: 0, risa: 0, casa: SQ.rincon(E) };
  };
  // se mete en la tierra y sale por otro sitio
  function cambia(E, u, meta, dt) {
    u.cambia += dt;
    if (u.cambia < ENTRA) { u.s = Math.max(0.001, u.tam * (1 - u.cambia / ENTRA)); u.cara = 'susto'; return; }
    if (u.donde !== String(meta)) { [u.x, u.y, u.tam] = sitioDe(E, meta); u.donde = String(meta); SQ.puertos.escena.terrones(u.x, u.y, 8, 2.4); SQ.puertos.voz.pop(); }
    const k = Math.min(1, (u.cambia - ENTRA) / SALE);
    u.s = Math.max(0.001, u.tam * SQ.suave(Math.min(1, k * 1.4))); u.sy = 1 + Math.sin(k * Math.PI * 3) * 0.22 * (1 - k); u.cara = meta ? 'feliz' : 'susto';
    if (k >= 1) { u.cambia = 0; u.sy = 1; }
  }
  function quieto(E, u, meta, dt) {
    u.risa = Math.max(0, u.risa - dt);
    u.bota = u.risa > 0 ? Math.abs(Math.sin(u.risa * 13)) * 0.35 : 0;
    if (u.risa > 0) u.cara = 'loco'; else u.cara = meta ? (Math.sin(E.tau * 0.9) > 0.8 ? 'feliz' : 'base') : 'dormido';
  }
  // recién salido del túnel, cae del techo en su sitio
  function aterriza(E, u, dt) {
    u.cae -= dt;
    const k = SQ.entre(u.cae / 0.45, 0, 1);
    u.bota = k * (2 - k) * 7; u.gy = k * 7; u.cara = 'loco'; u.sy = 1.1;
    if (u.cae > 0) return;
    Object.assign(u, { bota: 0, gy: 0, sy: 1, cara: 'apre' });
    E.tiembla = 0.16; SQ.puertos.voz.chof(); SQ.puertos.escena.terrones(u.x, u.y, 10, 2.8);
  }
  SQ.sigueTopo = (E, meta, dt) => {
    const u = E.topo;
    if (u.cae > 0) { aterriza(E, u, dt); return; }
    if (u.cambia > 0 || u.donde !== String(meta)) cambia(E, u, meta, dt); else quieto(E, u, meta, dt);
  };
  // están todos, pero aún le queda algún agujero: se parte de risa
  SQ.burlaTopo = () => {
    const { E } = SQ;
    if (!E.topo) return;
    E.topo.risa = 1.4;
    SQ.puertos.voz.tono(520, 760, 0.12, 0.2, 'triangle'); SQ.puertos.voz.tono(420, 640, 0.3, 0.16, 'triangle');
  };
})();
