// Fans Of Tapas · adaptador · DECORADO NUEVO (a prueba): los adornos de la mesa que ha elegido Pepins (comida/dibujos/mesa.js), en los sitios de siempre.
// Devuelve la lista de adornos, como FT.creaDecorado: todos se pueden cortar. El jamón es el de siempre.
'use strict';
FT.creaDecoradoNuevo = (taller, obrador) => {
  const { PI } = FT, { sc } = taller, D = FT.dibujosMesa, antes = sc.children.length, TUMBADO = PI / 2;   // los dibujos están de pie: tumbados, miran a la cámara
  // `mide`: su lado más largo; `giro`: cómo se apoya; `z`: cuánto gira sobre la mesa
  function coloca(G, mide, giro, x, y, z = 0) {
    const o = obrador.adorno(G, mide, giro);
    o.rotation.z = z; o.position.set(x, y, 0);
    o.position.z = 0.02 - new THREE.Box3().setFromObject(o).min.z;
    sc.add(o);
  }
  obrador.siembra(11);
  coloca(D.cuenco(obrador), 2.3, [TUMBADO - 0.3, 0, 0], -4.65, 2.5);
  coloca(obrador.aceitunas.rellena(true), 0.56, [0, 0.4, 0], -3.55, 1.6, 0.5);
  coloca(obrador.aceitunas.negra(true, true), 0.6, [0, 0.3, 0], -4.4, 1.35, 2.4);
  coloca(obrador.aceitunas.rellena(true), 0.56, [0, 0.4, 0], 4.75, 1.0, -0.6);
  FT.creaJamon(taller);
  coloca(D.huevosRotos(obrador), 1.9, [TUMBADO - 0.35, 0, 0], -5.55, -1.45);
  coloca(D.servilletero(obrador), 1.5, [0.75, 0.3, 0], -4.35, -2.45, 0.1);
  coloca(D.tortilla(obrador), 2.8, [TUMBADO - 0.4, 0.35, 0], 5.3, -2.2);
  const gilda = D.gilda(obrador);
  coloca(gilda, 2.1, [0.35, 0, 0], -2.5, 2.62, 0.12);
  coloca(gilda, 2.1, [0.35, 0, 0], -2.45, 2.12, 0.22);
  const castanuela = D.creaCastanuela(obrador);
  coloca(castanuela(true), 1.05, [0.1, 0.35, 0], -5.6, 0.35, 0.5);
  coloca(castanuela(true), 1.05, [0.1, -0.45, 0], -5.05, -0.35, -0.9);
  const deco = sc.children.slice(antes);
  deco.forEach(FT.separaDecorado);
  return deco;
};
// las castañuelas que toca el pez, con la madera de las de la mesa: van sin borlas y con el tamaño y el eje de las de siempre
FT.creaCastanuelaNueva = obrador => {
  const crea = FT.dibujosMesa.creaCastanuela(obrador);
  return (padre, k = 1) => {
    const G = new THREE.Group(), dentro = crea(false, 0);
    dentro.scale.setScalar(0.36); dentro.position.y = -0.3; G.add(dentro); G.scale.setScalar(k); padre.add(G);
    dentro.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.interior = o.userData.dentro; } });
    G.v = dentro.v;
    return G;
  };
};
