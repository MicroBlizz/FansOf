// Fans Of · NÚCLEO · el cargador: pide las hojas, las fuentes y los archivos de código, los cuenta para la splash y los pasa por la puerta de
// carga (PUERTA_CARGA, ADR 093), y apunta todo lo pedido (es lo que se guarda para jugar sin conexión). Una pieza de nucleo.js (tarea #28):
// recibe el documento, la puerta y el aviso a la splash, así que se prueba en Node.
'use strict';
(() => {
  // documento: el document · puerta: PUERTA_CARGA · aSplash(orden, ...datos): avisar a la splash, si está · conV: añade el ?v= ·
  // estilosComunes: las hojas de las pantallas comunes · consola: console · espera(fn, ms): setTimeout (las pausas de los reintentos)
  function cargador({ documento, puerta, aSplash, conV, estilosComunes, consola, espera = setTimeout }) {
    const pedido = [];   // todo lo que carga la página: es lo que se guarda para jugar sin conexión
    // cada hoja y cada script que se pide avisa a la splash al llegar o al fallar (la barra de carga y el aviso de error)
    const carga = { pide: () => aSplash('pide'), llega: () => aSplash('llega'), falla(src) { consola.error('No se ha podido cargar ' + src); aSplash('falla', src); } };
    // la puerta de carga le avisa también cuando ha cargado todo: la página y todo el código pedido (el load solo ya no basta)
    const avisosPuerta = Object.assign({ cargada: () => aSplash('cargada') }, carga);
    const pideHoja = (h, opcional) => { pedido.push(conV(h)); carga.pide(); puerta.hoja(conV(h), opcional); };

    // Hojas de estilo, en el orden en que se dan. Se escriben en la cabecera, en su sitio, pero sin bloquear el pintado (la splash sale ya):
    // el código del juego no corre hasta que han llegado todas. La primera de las comunes trae todas, en su orden.
    function estilos(...hojas) {
      puerta.avisa(avisosPuerta);
      for (const h of hojas.flatMap(x => (x === estilosComunes[0] ? estilosComunes : [x]))) pideHoja(h, false);
    }
    // Las hojas de las fuentes, las de core/fuentes/ (ADR 092): como una hoja más, pero opcionales (si una falta, el juego sale con la letra
    // de repuesto).
    function fuentes(...hojas) {
      puerta.avisa(avisosPuerta);
      for (const h of hojas) pideHoja(h, true);
    }
    // El código sale a la página en el orden en que se pidió: la cola retiene a cada archivo hasta que la puerta se ha abierto y su preload ha
    // llegado (o se ha dado por perdido), así que uno que tarda o se reintenta no cambia el orden de ejecución.
    const cola = []; let abierta = false, registrada = false;
    function vuelca() { while (abierta && cola.length && cola[0].listo) documento.body.appendChild(cola.shift().s); }
    // Un archivo de código. Con async = false se ejecutan en el orden en que se piden, aunque lleguen desordenados. Se empieza a bajar ya
    // (preload) pero no se pone en la página hasta que se abre la puerta de carga: así arranca con sus hojas y su letra. Si el preload falla
    // (un 503 suelto), se pide otra vez hasta 2 veces con otra URL (?reintento=n); agotados, el script entra igual y su onerror avisa.
    // opcional: si no llega, el juego sigue (no para la splash) y no se reintenta; es lo que no hace falta para jugar (estadísticas, panel DEV)
    // Paquetes (ADR 276): un archivo puede estar en varios paquetes. `lote` pide una secuencia de código en orden y, donde un paquete encaja
    // ENTERO (su miembro 0 es el archivo que toca y sus miembros son justo los siguientes), pide el paquete y salta esos archivos; si no, suelto.
    // `dentro` guarda las direcciones que ya corren dentro de un paquete pedido: pedirlas otra vez no hace nada.
    const dentro = new Set();
    const absoluta = src => (typeof conV.absoluta === 'function' ? conV.absoluta(src) : src.split(/[?#]/)[0]);
    const paquetesDe = src => (typeof conV.paquete === 'function' ? conV.paquete(src) : []);
    // el paquete más largo que empieza en srcs[i] y coincide exactamente con srcs[i..i+total); null si ninguno
    function paqueteQueEncaja(srcs, i) {
      const encajan = paquetesDe(srcs[i]).filter(m => m.indice === 0 && i + m.total <= srcs.length && m.miembros.every((a, k) => absoluta(srcs[i + k]) === a));
      return encajan.reduce((mejor, m) => (!mejor || m.total > mejor.total ? m : mejor), null);
    }
    function lote(srcs, opcional = false) {
      for (let i = 0; i < srcs.length;) {
        const m = paqueteQueEncaja(srcs, i);
        if (m) { m.miembros.forEach(a => dentro.add(a)); pideScript(m.paquete, m.paquete, opcional); i += m.total; }
        else { codigo(srcs[i], opcional); i++; }
      }
    }
    // un archivo suelto: si ya corrió dentro de un paquete pedido no hace nada, y si no se pide suelto (nunca inicia un paquete)
    function codigo(src, opcional = false) { if (!dentro.has(absoluta(src))) pideScript(src, conV(src), opcional); }
    function pideScript(src, url, opcional) {
      const s = documento.createElement('script'), entrada = { s, listo: false };
      s.src = url; s.async = false;
      s.onload = () => { carga.llega(); puerta.codigoHecho(); };
      s.onerror = () => { if (!opcional) carga.falla(src); else { consola.error('No se ha podido cargar ' + src); carga.llega(); } puerta.codigoHecho(); };
      carga.pide(); pedido.push(url); puerta.codigoPide();
      if (!registrada) { registrada = true; puerta.alAbrir(() => { abierta = true; vuelca(); }); }
      cola.push(entrada);
      const sonda = puerta.abierta ? null : documento.createElement('link');
      if (!sonda || !(sonda.relList && sonda.relList.supports && sonda.relList.supports('preload'))) { entrada.listo = true; vuelca(); return; }
      const listo = () => { entrada.listo = true; vuelca(); };
      const pon = (l, u, n) => {
        l.rel = 'preload'; l.as = 'script'; l.href = u; l.onload = listo;
        l.onerror = () => (opcional || n >= puerta.PAUSAS_REINTENTO_MS.length ? listo() : espera(() => {
          const u2 = puerta.conReintento(url, n + 1); s.src = u2; if (l.remove) l.remove(); pon(documento.createElement('link'), u2, n + 1);
        }, puerta.PAUSAS_REINTENTO_MS[n]));
        documento.head.appendChild(l);
      };
      pon(sonda, url, 0);
    }
    // Un archivo de código que se pide cuando la página ya ha cargado (el panel DEV de quien tiene el rol «alfa», ADR 096): se pone en la página sin
    // pasar por la puerta ni contarse para la splash, que ya se ha ido. Opcional siempre: si no llega, solo se apunta en la consola.
    function codigoTardio(src) {
      if (dentro.has(absoluta(src))) return;   // ya está dentro de un paquete pedido
      const s = documento.createElement('script'); s.src = conV(src);
      s.onerror = () => consola.error('No se ha podido cargar ' + src);
      documento.body.appendChild(s);
    }
    // ya se ha pedido todo el código: la barra de la splash ya puede contarlo, la puerta puede abrirse (cuando lleguen las hojas)
    // y la carga puede darse por acabada
    function todoPedido() { aSplash('todoPedido'); puerta.avisa(avisosPuerta); puerta.todoPedido(); }

    return { pedido, carga, estilos, fuentes, codigo, lote, codigoTardio, todoPedido };
  }

  if (typeof NUCLEO_PIEZAS !== 'undefined') NUCLEO_PIEZAS.cargador = cargador;
  if (typeof module !== 'undefined') module.exports = cargador;
})();
