// Fans Of Tapas · adaptador · INGREDIENTES CLÁSICOS, de una sola pieza: [nombre, forma, piel, interior, color de las gotas].
'use strict';
FT.creaClasicos = ({ liso, dentro, pon, lluvia, elip }) => {
  const TAPAS = [
    [
      'chorizo',
      elip(0.95, 0.36, 0.36),
      liso('#8c2015'),
      dentro(g => {
        pon(g, '#a82a1c', 0, 0, 140);
        lluvia(g, 60, ['#f0c0a0', '#d6543a', '#7a1810'], 9);
      }),
      '#c8391f',
    ],
    [
      'pan',
      elip(1.15, 0.46, 0.42),
      liso('#c9853a'),
      dentro(g => {
        pon(g, '#f6e6c2', 0, 0, 140);
        lluvia(g, 44, ['#e6cf9e', '#fff6de'], 9);
      }),
      '#f0d9a8',
    ],
    [
      'croqueta',
      elip(0.72, 0.42, 0.42),
      liso('#c67a22'),
      dentro(g => {
        pon(g, '#fbeccb', 0, 0, 140);
        lluvia(g, 22, ['#d97b6c', '#f3d9a4'], 9);
      }),
      '#f7e2b0',
    ],
    [
      'tortilla',
      new THREE.CylinderGeometry(0.78, 0.78, 0.42, 30).rotateX(1.1),
      liso('#e5a72c'),
      dentro(g => {
        pon(g, '#f4cf58', 0, 0, 140);
        lluvia(g, 34, ['#f9e6a0', '#e8b93c'], 20);
      }),
      '#f4cf58',
    ],
    [
      'queso',
      new THREE.CylinderGeometry(0.95, 0.95, 0.55, 20, 1, false, 0, 1.5).translate(-0.35, 0, -0.35).rotateX(1.2),
      liso('#3b2a1c'),
      dentro(g => {
        pon(g, '#f7e4a6', 0, 0, 140);
        lluvia(g, 16, ['#e6c976'], 8);
      }),
      '#f7e4a6',
    ],
    [
      'pimiento',
      elip(0.85, 0.3, 0.3),
      liso('#3f8f2e'),
      dentro(g => {
        pon(g, '#4da23a', 0, 0, 140);
        pon(g, '#cfe6a0', 0, 0, 68);
        lluvia(g, 16, ['#fbf6d8'], 7, 46);
      }),
      '#7cc04e',
    ],
    [
      'aceituna',
      elip(0.58, 0.48, 0.48),
      liso('#7f9130'),
      dentro(g => {
        pon(g, '#b9c65c', 0, 0, 140);
        pon(g, '#d8371f', 0, 0, 38);
      }),
      '#b9c65c',
    ],
    [
      'huevo',
      elip(0.62, 0.48, 0.48),
      liso('#fbf5ea'),
      dentro(g => {
        pon(g, '#fffdf6', 0, 0, 140);
        pon(g, '#f6a91c', 0, 0, 52);
      }),
      '#f6a91c',
    ],
    [
      'morcilla',
      elip(0.95, 0.36, 0.36),
      liso('#2c1516'),
      dentro(g => {
        pon(g, '#3a1a1b', 0, 0, 140);
        lluvia(g, 70, ['#e9dcc8', '#5d2a28'], 6);
      }),
      '#7a3030',
    ],
  ];
  TAPAS.forEach(t => {
    const g = t[1].index ? t[1].toNonIndexed() : t[1];
    g.clearGroups();
    t[1] = g;
  });
  return TAPAS;
};
