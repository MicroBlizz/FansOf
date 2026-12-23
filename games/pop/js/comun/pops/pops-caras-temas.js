// Fans of Pop · Qué CARAS lleva cada pop de la biblioteca (tarea 708, ADR 422; Pepins: «muchísimas y temáticas de cada mundo, como ojos
// de planeta con frío en mundos fríos»). Cada pop tiene un tema con 4 caras propias en reposo y 4 pulsado, que salen el doble de veces
// que las de siempre (PP_CARAS, js/comun/dibujo/caritas-variadas.js). Una cara es { ojos, boca, extra, tiembla }; los trazos nuevos, en
// pops-caras.js. Dominio puro: sin reloj ni azar (la elección sale de la casilla y del nivel).
'use strict';
const PP_POPS_CARAS = (() => {
  const c = (ojos, boca, extra = null, tiembla = false) => Object.freeze({ ojos, boca, extra, tiembla });
  const TEMAS = {
    dulce: { reposo: [c('corazon', 'relame', 'virutas'), c('estrella', 'lengua', 'rubor'), c('feliz', 'relame'), c('grande', 'gato', 'virutas')],
      pulsada: [c('apretado', 'inflada'), c('corazon', 'beso'), c('dormido', 'relame', 'z'), c('espiral', 'lengua', 'virutas')] },
    agua: { reposo: [c('punto', 'sonrisa', 'gafas'), c('estrella', 'abierta'), c('guino', 'gato', 'salpicon'), c('grande', 'o', 'pompa')],
      pulsada: [c('apretado', 'inflada'), c('redondo', 'o', 'salpicon'), c('dormido', 'punto', 'pompa'), c('espiral', 'onda')] },
    frio: { reposo: [c('planeta', 'tirita', null, true), c('punto', 'sonrisa', 'narizroja'), c('feliz', 'o', 'vaho'), c('escarcha', 'gato', 'copo')],
      pulsada: [c('apretado', 'o', 'vaho'), c('dormido', 'tirita', null, true), c('escarcha', 'linea', 'copo'), c('planeta', 'onda', 'narizroja', true)] },
    espacio: { reposo: [c('planeta', 'o'), c('estrella', 'abierta', 'destellos'), c('grande', 'sonrisa', 'antenas'), c('estrella', 'gato', 'antenas')],
      pulsada: [c('espiral', 'onda', 'destellos'), c('planeta', 'tirita', null, true), c('redondo', 'o', 'antenas'), c('apretado', 'dientes', 'destellos')] },
    campo: { reposo: [c('flor', 'sonrisa', 'rubor'), c('feliz', 'gato', 'petalo'), c('punto', 'o', 'nota'), c('flor', 'abierta')],
      pulsada: [c('dormido', 'punto', 'petalo'), c('apretado', 'inflada', 'rubor'), c('flor', 'beso'), c('espiral', 'onda', 'petalo')] },
    calor: { reposo: [c('punto', 'sonrisa', 'gafas'), c('feliz', 'lengua', 'sudor'), c('corazon', 'abierta'), c('guino', 'gato', 'sudor')],
      pulsada: [c('apretado', 'dientes', 'sudor'), c('espiral', 'lengua', 'sudor'), c('dormido', 'o', 'z'), c('redondo', 'o', 'gota')] },
    brillo: { reposo: [c('diamante', 'sonrisa', 'destellos'), c('grande', 'abierta', 'brillo'), c('corazon', 'gato'), c('redondo', 'o', 'eco')],
      pulsada: [c('apretado', 'dientes', 'destellos'), c('diamante', 'o'), c('redondo', 'onda', 'gota'), c('feliz', 'abierta', 'eco')] },
    sabio: { reposo: [c('gafotas', 'sonrisa'), c('gafotas', 'o', 'nota'), c('punto', 'sonrisa', 'corona'), c('guino', 'gato', 'corona')],
      pulsada: [c('gafotas', 'linea', 'z'), c('dormido', 'punto', 'corona'), c('apretado', 'inflada'), c('gafotas', 'onda', 'gota')] },
    pixel: { reposo: [c('pixel', 'pixel'), c('pixel', 'sonrisa', 'chispa'), c('estrella', 'abierta', 'chispa'), c('guino', 'pixel')],
      pulsada: [c('equis', 'pixel'), c('equis', 'o', 'chispa'), c('espiral', 'onda', 'chispa'), c('apretado', 'pixel')] },
    fiesta: { reposo: [c('estrella', 'abierta', 'destellos'), c('feliz', 'lengua', 'nota'), c('corazon', 'sonrisa', 'virutas'), c('guino', 'gato', 'nota')],
      pulsada: [c('apretado', 'abierta', 'destellos'), c('espiral', 'onda'), c('feliz', 'abierta', 'nota'), c('redondo', 'o', 'virutas')] },
    // la Bola de Navidad y el Mundo de Nieve (tarea 857): nariz roja, copos, vaho y destellos de luces
    navidad: { reposo: [c('estrella', 'sonrisa', 'narizroja'), c('feliz', 'abierta', 'copo'), c('corazon', 'gato', 'destellos'), c('guino', 'lengua', 'rubor')],
      pulsada: [c('apretado', 'o', 'vaho'), c('dormido', 'punto', 'copo'), c('espiral', 'onda', 'destellos'), c('redondo', 'abierta', 'narizroja')] },
  };
  const POR_TEMA = {
    dulce: ['pasteleria', 'heladeria', 'macaron', 'helado'],
    agua: ['playa', 'mar', 'lago', 'cascada'],
    frio: ['aurora', 'cometa'],
    espacio: ['espacio', 'nebulosa', 'anillos', 'meteoritos', 'estacion', 'asteroides', 'agujeros', 'galaxia', 'estrellas', 'portal'],
    campo: ['boton', 'bosque', 'cerezos', 'prado', 'molinos', 'huerto', 'girasoles', 'lavanda', 'mirador', 'nubes', 'puente', 'colmena'],
    calor: ['desierto', 'volcan', 'selva'],
    brillo: ['cueva', 'tesoro'],
    sabio: ['biblioteca', 'castillo'],
    pixel: ['arcade'],
    fiesta: ['feria', 'juguetes', 'liso'],
    navidad: ['navidad'],
  };
  const TEMA_DE = Object.freeze(Object.fromEntries(Object.entries(POR_TEMA).flatMap(([t, ids]) => ids.map(id => [id, t]))));
  Object.values(TEMAS).forEach(Object.freeze);

  // un número de 0 a 1 fijo para (casilla, nivel, sal): el mismo reparto en cada fotograma
  function hash(i, semilla, sal) {
    let h = Math.imul((i | 0) + 0x9e37, 0x85ebca6b) ^ Math.imul((semilla | 0) + sal, 0xc2b2ae35);
    h ^= h >>> 13; h = Math.imul(h, 0x27d4eb2d); h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
  }

  // las piezas sueltas (ojos, bocas, extras) de un lado de la cara: las de las caras del tema y las de siempre de ese lado
  function piezas(propias, siempre) {
    const caras = [...(propias || []), ...siempre], sin = l => [...new Set(l)];
    return { ojos: sin(caras.map(k => k.ojos)), bocas: sin(caras.map(k => k.boca)), extras: [null, ...sin(caras.map(k => k.extra).filter(Boolean))] };
  }
  const toma = (lista, i, semilla, sal) => lista[Math.floor(hash(i, semilla, sal) * lista.length)];

  // la cara de la casilla i en el nivel `semilla` con el pop `id`: `estado` 'despierta' (levantada) o 'dormida' (pulsada).
  // Devuelve sus partes. Pepins (13-12-2026): «muy muy variadas y diferentes en cada pantalla»: un tercio, las del tema; otro, las de
  // siempre (PP_CARA_PARTES); y el resto, una cara nueva armada con ojos, boca y extra sueltos de esas mismas (cientos de mezclas por nivel)
  function elige(id, estado, i, semilla, base = PP_CARAS, partes = PP_CARA_PARTES) {
    const lado = estado === 'despierta' ? 'reposo' : 'pulsada', tema = TEMAS[TEMA_DE[id]], propias = tema && tema[lado];
    const siempre = base[estado === 'despierta' ? 'despierta' : 'dormida'].map(k => partes[k]);
    const dado = hash(i, semilla, 0x51);
    if (propias && dado < 1 / 3) return toma(propias, i, semilla, 0x2b);
    if (dado < 2 / 3) return toma(siempre, i, semilla, 0x77);
    const P = piezas(propias, siempre), ojos = toma(P.ojos, i, semilla, 0x13);
    return Object.freeze({ ojos, boca: toma(P.bocas, i, semilla, 0x29), extra: toma(P.extras, i, semilla, 0x3d), tiembla: ojos === 'planeta' });
  }

  return Object.freeze({ TEMAS: Object.freeze(TEMAS), TEMA_DE, elige });
})();
