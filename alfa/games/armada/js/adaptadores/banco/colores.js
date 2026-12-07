// Fans of Armada · adaptador · COLORES del banco de aspecto: qué color tiene cada clave de las piezas (dominio/banco/piezas.js) y cada
// partícula de los efectos, iguales para las tres técnicas. Lo que cambia la paleta de una facción cambiará aquí.
'use strict';
AR.coloresBanco = (() => {
  const PIEZAS = {
    casco: '#c3cedb', casco2: '#7f8ba0', oscuro: '#3a4152', acento: '#f08a3c', cristal: '#6fe0ff', motor: '#5b6475', tobera: '#ffd38a',
  };
  const FONDO = '#0e1320';
  const CONTORNO = '#121722';
  // [r, g, b] de 0 a 1 y la opacidad máxima de cada partícula; `aditiva`: brilla (se suma a lo de debajo) en vez de tapar
  const EFECTOS = {
    humo: { rgb: [0.62, 0.65, 0.7], alfa: 0.55 },
    estela: { rgb: [0.8, 0.8, 0.84], alfa: 0.45 },
    fogonazo: { rgb: [1, 0.92, 0.55], alfa: 1, aditiva: true },
    chispa: { rgb: [1, 0.72, 0.3], alfa: 1, aditiva: true },
    propulsion: { rgb: [0.5, 0.85, 1], alfa: 0.9, aditiva: true },
    auxiliar: { rgb: [0.9, 0.97, 1], alfa: 0.8, aditiva: true },
    explosion: { rgb: [1, 0.58, 0.2], alfa: 1, aditiva: true },
    chispa_escudo: { rgb: [0.55, 0.95, 1], alfa: 1, aditiva: true },
  };
  const ESCUDO = [0.35, 0.85, 1];
  const TRAZA = [1, 0.97, 0.85];   // la trazadora de la defensa puntual
  // por tipo de proyectil (dominio/banco/efectos.js CLASE): la energía en cian, lo cinético en amarillo y lo guiado según su carga
  const PROYECTILES = {
    bala: { rgb: [1, 0.9, 0.55], tam: 1 }, obus: { rgb: [1, 0.95, 0.6], tam: 2 }, granada: { rgb: [1, 0.7, 0.35], tam: 3 },
    pulso: { rgb: [0.45, 1, 1], tam: 2 }, misil: { rgb: [1, 1, 1], tam: 2.5 }, emp: { rgb: [0.75, 0.5, 1], tam: 2.5 },
    torpedo: { rgb: [1, 0.45, 0.35], tam: 4 },
  };
  // el haz del láser, ancho y cian; el del railgun, un trazo blanco y fino
  const HAZ = { laser: { rgb: [0.45, 1, 1], ancho: 1.2 }, rail: { rgb: [0.95, 0.97, 1], ancho: 0.5 } };
  // [r, g, b, a] de una partícula según lo que le queda de vida
  function deParticula(p) {
    const e = EFECTOS[p.tipo];
    return [...e.rgb, e.alfa * Math.max(0, p.vida / p.max)];
  }
  // un tono más claro u oscuro de un color #rrggbb (f > 1 aclara)
  function tono(hex, f) {
    const c = [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * f)));
    return `#${c.map(n => n.toString(16).padStart(2, '0')).join('')}`;
  }
  return { PIEZAS, FONDO, CONTORNO, EFECTOS, PROYECTILES, HAZ, ESCUDO, TRAZA, deParticula, tono };
})();
