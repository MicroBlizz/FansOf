// Fans Of Tapas · adaptador · CORTES A COMPÁS (barra en espejo): hace saltar la comida de cada marca pequeña para que esté en su sitio justo
// en el pulso, y decide qué pasa cuando el dedo pasa por ella. Las reglas, en dominio/marcas.js.
'use strict';
FT.creaCortes = ({ R, carril, vuelo, dura }) => {
  const lanzadas = new WeakSet(), desde = (bola, pulso) => (pulso - bola.b) * dura(pulso);
  const vivas = () => carril.bolas.filter(a => a.corte && carril.viva(a));
  return {
    desde,
    // `quien(bola)` da { nivel, turno }
    lanza(pulso, quien) {
      for (const a of vivas()) {
        if (lanzadas.has(a) || desde(a, pulso) < -R.espejo.salta) continue;
        lanzadas.add(a);
        const { nivel, turno } = quien(a), reparto = FT.repartoDe(nivel, turno, vuelo.tapas);
        vuelo.lanzaMarca(a, reparto, FT.sitioDeCorte(turno, reparto.dado));
      }
    },
    // ¿hay una comida a punto? Un dedo que baja entonces puede ser el principio de un tajo
    toca: pulso => vivas().some(a => Math.abs(desde(a, pulso)) < R.espejo.avisa),
    // al cambiar de sentido sin levantar el dedo empieza otro tajo. El primero de un dedo que ya ha acertado al bajar no se castiga si roza
    // la comida que viene después
    gira(dedo, dx, dy) {
      if (!dedo.tajo || dx * dedo.tajo.dx + dy * dedo.tajo.dy < 0) dedo.tajo = { muerto: false, cortes: !dedo.tajo && dedo.acertado ? 1 : 0 };
      dedo.tajo.dx = dx; dedo.tajo.dy = dy;
    },
    // la comida `o` alcanzada: { que, j }, con j como lo da el carril
    pasa(o, dedo, pulso) {
      const error = desde(o.bola, pulso), hayOtra = vivas().some(a => a !== o.bola && Math.abs(desde(a, pulso)) < R.bien);
      const que = FT.juzgaTajo(error, dedo.tajo, hayOtra, R);
      if (que === 'pronto') dedo.tajo.muerto = true;
      if (que !== 'corta') return { que };
      dedo.tajo.cortes++; o.bola.n = Math.abs(error) < R.clavado ? 2 : 1;
      return { que, j: { n: o.bola.n, bola: o.bola, error } };
    },
  };
};
