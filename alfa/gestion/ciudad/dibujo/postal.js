// La postal: al abrir, qué ha pasado desde la última vez que se miró. Se guarda solo en este navegador.
'use strict';
(() => {
  const { LAND } = CIUDAD;
  const guarda = {
    lee(k) {
      try {
        return localStorage.getItem(k);
      } catch (e) {
        console.warn('La ciudad no puede leer la memoria del navegador:', e.message);
        return null;
      }
    },
    pon(k, v) {
      try {
        localStorage.setItem(k, v);
      } catch (e) {
        /* sin memoria: la próxima vez se cuenta el último día */
        console.warn('La ciudad no puede guardar la última visita:', e.message);
      }
    }
  };
  /* lo terminado no es una parada (es un árbol del parque), pero se cuenta */
  const HECHA = { id: 'hecha', nombre: 'Terminadas' };
  const llave = (c) => 'ciudad-vista-' + c.id;
  const veces = (n, una, varias) => (n === 1 ? una : varias);
  /* lo último de cada tarea en una parada, lo más nuevo primero */
  const enParada = (nuevas, p) => [...new Map(nuevas.filter((n) => n.parada === p.id).map((n) => [n.tarea || n.cuando, n])).values()].reverse();
  const fraseLlegada = (c, p, m) => {
    if (p.dibujo === 'mar') return `${veces(m.length, 'barco zarpó con', 'barcos zarparon. El último, con')} ${m[0].nombre}.`;
    const dos = m
        .slice(0, 2)
        .map((n) => `${LAND[c.land(n.barrio)][0]}, ${n.nombre[0].toLowerCase() + n.nombre.slice(1)}`)
        .join('; '),
      cola = m.length > 2 ? ` y ${m.length - 2} más` : '';
    if (p.id === HECHA.id) return `${veces(m.length, 'tarea terminada', 'tareas terminadas')}: ${dos}${cola}.`;
    if (p.dibujo === 'caseta') return `${veces(m.length, 'tarea quedó lista', 'tareas quedaron listas')} para revisar: ${dos}${cola}.`;
    return `${veces(m.length, 'tren llegó', 'trenes llegaron')} a «${p.nombre}»: ${dos}${cola}.`;
  };
  const fondo = (c, p) => {
    if (p === HECHA) return '#dfeadb';
    if (p.dibujo === 'mar') return '#cfeaf6';
    return p === c.yards[c.yards.length - 1] ? '#dfeadb' : '#d9e8f8';
  };
  const llegadas = (c, desde) => {
    const nuevas = c.news.filter((n) => Date.parse(n.cuando) > desde);
    return [...c.stops.filter((p) => p.dibujo !== 'obras'), HECHA]
      .map((p) => [p, enParada(nuevas, p)])
      .filter(([, m]) => m.length)
      .map(([p, m]) => ({ n: String(m.length), text: fraseLlegada(c, p, m), look: 'background: ' + fondo(c, p) }));
  };
  const casetas = (c) => {
    const casas = c.things.filter((o) => o.kind === 'train' && !o.port),
      lineas = [],
      avisa = (estado, una, varias, color) => {
        const l = casas.filter((o) => o.state === estado);
        if (l.length) lineas.push({ n: String(l.length), text: `${veces(l.length, una, varias)}: ${l.map((o) => o.name).join('; ')}.`, look: 'background: ' + color });
      };
    avisa('fail', 'ha fallado', 'han fallado', '#fbdcd8');
    avisa('block', 'te espera', 'te esperan', '#fdecb3');
    const zeta = casas.filter((o) => o.state === 'sleep').length,
      viva = casas.filter((o) => o.awake).length,
      dormidas = zeta ? ` y ${zeta} ${veces(zeta, 'dormida', 'dormidas')}` : '';
    lineas.push({ n: String(viva), text: `${veces(viva, 'caseta despierta', 'casetas despiertas')}${dormidas}.`, look: 'background: #e6dffa' });
    return lineas;
  };
  const CIFRA = '; flex: none; box-sizing: border-box; min-width: 40px; height: 40px; padding: 0 6px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 19px; font-weight: 900';

  Object.assign(CIUDAD.Pagina.prototype, {
    /* al pintar la ciudad por primera vez: desde cuándo se cuenta, y si hay algo que no se ha visto */
    postcard(c) {
      const antes = guarda.lee(llave(c)),
        ya = Date.parse(c.read),
        desde = antes && Date.parse(antes) < ya ? Date.parse(antes) : ya - 864e5;
      this.desde = { desde, primera: !antes };
      guarda.pon(llave(c), c.read);
      return antes !== c.read;
    },
    /* con la página abierta se está mirando: la próxima visita cuenta desde aquí */
    visto(c) {
      guarda.pon(llave(c), c.read);
    },
    cardVals(c) {
      const q = this.desde,
        desde = q ? q.desde : Date.parse(c.read) - 864e5,
        lineas = [...llegadas(c, desde), ...casetas(c)];
      return {
        hasPostal: this.state.card && !this.state.watch,
        postalTitle: q && !q.primera ? 'Desde tu última visita' : 'En el último día',
        postalLines: lineas.map((z) => ({ ...z, look: z.look + CIFRA })),
        closePostal: () => this.setState({ card: false }),
        openPostal: () => this.setState({ card: true, sel: '' })
      };
    }
  });
})();
