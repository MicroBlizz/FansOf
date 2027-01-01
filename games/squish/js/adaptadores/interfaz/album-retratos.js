// Fans of Squish · adaptador · RETRATOS DEL ÁLBUM (tarea 1086): dibuja con el 3D del juego cualquier animal con una cara, o un trasto, la
// primera vez que se pide, y guarda la imagen. Deja a los animales como estaban.
'use strict';
SQ.creaAlbumRetratos = escena => {
  const hechos = {};
  function animal(k, cara) {
    const a = SQ.E.todos.find(q => q.k === k), antes = { x: a.x, y: a.y, cara: a.cara, mira: a.mira, mod: a.mod, visto: a.b.g.visible };
    a.viste(a.deSiempre); a.b.prenda('');
    Object.assign(a, { x: 3, y: 5, cara, mira: [0, 0], sello: '' });
    a.b.pinta(); a.b.ve(true); a.b.pon(3, 5, 0); a.pintaCara();   // por si estaba medio invisible haciendo de las suyas
    a.b.huesos({ dt: 0.4, tau: 0, alza: 0, mira: [0, 0], mimo: 0, lado: 0, vx: 0, vy: 0, cx: 3, cy: 5, fase: 0 });
    const lado = Math.max(a.w + 0.5, a.h + 0.75), imagen = escena.retrato([a.b.g], [3 - lado / 2, 5 - lado / 2 - 0.1, lado, lado], 260);
    a.b.ve(false); a.viste(antes.mod);
    Object.assign(a, { x: antes.x, y: antes.y, cara: antes.cara, mira: antes.mira, sello: '' });
    a.b.pon(a.x, a.y, 0); a.b.ve(antes.visto); a.pintaCara();
    a.b.pinta({ rojo: a.rojo, hollin: a.hollin, nitidez: a.nitidez });
    return imagen;
  }
  function trasto(k) {
    const z = escena.trasto(k), lado = k === 'calabaza' ? 2.2 : 1.5;
    z.position.set(3, 0, 5);
    const imagen = escena.retrato([z], [3 - lado / 2, 5 - lado / 2 - 0.2, lado, lado], 220);
    z.visible = false;
    return imagen;
  }
  // la dirección de la imagen de `k` (pieza de animales.js o trasto) con `cara`: '', 'mimo' o 'enfado'
  return (k, cara = '') => {
    const clave = k + '|' + cara;
    return hechos[clave] || (hechos[clave] = (SQ.ANIMALES[k] ? animal(k, cara) : trasto(k)).toDataURL());
  };
};
