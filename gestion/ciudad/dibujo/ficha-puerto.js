// Lo del puerto y la fábrica dentro de la ficha: el barco y su carga, el semáforo, las novedades, los envíos y los pedidos de Yoshi.
'use strict';
(() => {
  const { LAND, cuandoFue, estilo } = CIUDAD;
  const { punto, cuantos } = estilo;
  const abajo = (s) => punto(s) + '; margin-top: 3px';
  const alta = (s) => s[0].toUpperCase() + s.slice(1);
  const enviado = (e) => {
    if (e.donde === 'produccion') return 'En producción desde el ' + cuandoFue(e.cuando);
    return e.donde === 'barco' ? 'En el barco, sale con la próxima release' : 'En el puerto';
  };
  const carga = (q) => ({
    name: q.nombre + (q.numero ? ' · ' + q.numero : ''),
    note: LAND[q.land][0] + (q.nota ? '. ' + alta(q.nota) : ''),
    dot: abajo(q.pide ? 'wait' : 'done'),
    link: q.enlace || '#',
    commits: q.commits || []
  });
  const check = (q) => ({
    name: q.nombre,
    note: { verde: 'En verde', ambar: 'En marcha o sin lanzar', rojo: 'Ha fallado' }[q.estado],
    dot: abajo({ verde: 'work', ambar: 'block', rojo: 'fail' }[q.estado]),
    link: q.enlace || '#',
    commits: []
  });
  /* cuántos tienen marca en la galería, si los datos lo dicen */
  const marcas = (n) => {
    if (n === undefined) return '';
    return n ? ` ${n} con marca.` : ' Ninguno con marca en la galería.';
  };
  const pedido = (p) => ({
    name: p.nombre,
    note: `${cuantos(p.archivos, 'archivo', 'archivos')}, hace ${p.hace}.${p.cargados ? ` ${p.cargados} ya en main.` : ''}${marcas(p.revisados)}`,
    dot: punto('') + '; border-radius: 4px; margin-top: 3px',
    link: p.enlace,
    commits: []
  });
  /* la lista de abajo de la ficha, según lo que se haya elegido */
  const lista = (o, c) => {
    if (o.kind === 'ship') return c.load.map(carga);
    if (o.kind === 'signal') return c.signal.lista.map(check);
    return (o.made || []).map(pedido);
  };
  const novedades = (o, c) => {
    const notas = c.notes || [];
    return {
      hasNews: !!o && o.kind === 'ship' && !!c.notes,
      newsText: notas.length ? '' : 'Ningún juego sube de versión, así que no hay novedades escritas para los jugadores.',
      news: notas.map((q) => ({ name: `${(LAND[c.land(q.juego)] || [q.juego])[0]} ${q.version}`, lines: q.texto.map((t) => ({ t })) }))
    };
  };
  const envios = (o) => {
    const sent = (o && o.sent) || [];
    return {
      hasSent: sent.length > 0,
      sentTitle: 'Envíos de esta tarea: ' + sent.length,
      sent: sent.map((e) => ({ name: enviado(e), dot: abajo(e.donde === 'produccion' ? 'work' : 'done'), commits: e.commits }))
    };
  };

  Object.assign(CIUDAD.Pagina.prototype, {
    valsPuerto(c, o) {
      const load = o ? lista(o, c) : [];
      return {
        ...novedades(o, c),
        ...envios(o),
        load,
        hasLoad: load.length > 0 || (!!o && o.kind === 'signal'),
        hasGoods: !!o && (o.made || []).length > 0
      };
    }
  });
})();
