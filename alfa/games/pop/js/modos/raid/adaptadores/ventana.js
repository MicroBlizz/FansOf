// Fans of Pop · RAID, la ventana de PREMIOS Y RANKING (adaptador de pantalla, tarea 489, Pepins 30-11-2026): se abre con «Ver premios» o tocando
// la barra de paradas del pie (js/modos/raid/adaptadores/hud.js). Tres pestañas: PREMIOS (todos los escalones con lo que llevas: los que ya tienes en
// verde, el siguiente con su medidor y el extra si entre todos se vacía el tablero), MÁS POPS y MÁS DAÑO AL JEFE (servidor/216, por la red;
// se piden una vez cada vez que se abre la ventana).
// · abre({ cuenta, raid, red }): la abre con tu cuenta (burbujas + golpes), la raid (null = la de la semana) y la red (PP_RAID_RED).
// · filas(paradas, cuenta, ctx) y filasRanking(d, unidad, ctx): el HTML (sin DOM, para los tests); ctx = { tr, icono, miles, ayudas, monton, esc } (ayudas = PP_RAID_HUD.ayudas; monton = ppMonton, tarea 532).
// Lee de Pop: ppAbre, ppCierra, ppBoton, ppIcono, ppEsc, ppMonton, play, PP_CFG, PP_RAID_PREMIOS, PP_RAID_HUD, tr.
'use strict';
const PP_RAID_VENTANA = (() => {
  // lo de debajo del nombre de un escalón: hecho, el medidor del siguiente o nada
  function debajo(e, cuenta, { tr, miles }) {
    if (e.estado === 'ok') return `<small>${tr('¡Conseguido!')}</small>`;
    if (e.estado !== 'siguiente') return '';
    return `<small>${tr('Llevas {a} de {b}', { a: miles(cuenta), b: miles(e.desde) })}</small>`
      + `<span class="pp-raid-mini"><i style="width:${(e.parte * 100).toFixed(1)}%"></i></span>`;
  }
  // una fila por escalón: la marca (hecho o su número), qué pide y lo que da. En ESCALERA (Pepins, 01-12-2026): el premio más alto arriba y se
  // sube desde abajo
  function filas(paradas, cuenta, ctx) {
    const { tr, icono, miles, ayudas = () => '', monton = null } = ctx;
    return paradas.lista.slice().reverse().map(e => {
      const marca = e.estado === 'ok' ? '<b class="pp-raid-hecho"></b>' : `<b class="pp-raid-num">${e.nivel}</b>`;
      const pide = e.desde <= 1 ? tr('Por jugar') : tr('{n} burbujas', { n: miles(e.desde) });
      const ay = ayudas(e.ayudas, icono, 20, monton);
      const da = icono('i-moneda', 22) + ' ' + miles(e.monedas) + (e.perlas ? ' ' + icono('i-perla', 22) + ' ' + e.perlas : '') + (ay ? ' ' + ay : '')
        + (e.marcoNuevo ? `<small>${tr('+ marco')}</small>` : '');
      return `<div class="pp-raid-escalon" data-estado="${e.estado}">${marca}<span><b>${pide}</b>${debajo(e, cuenta, ctx)}</span><span>${da}</span></div>`;
    }).join('');
  }
  // un ranking ({ lista, yo, total }): los primeros, tu fila al final si quedas fuera, y cuántos hay y en qué se cuenta
  function filasRanking(d, unidad, { tr, miles, esc }) {
    if (!d.lista.length) return `<p class="pp-sub">${tr('Todavía no hay nadie: ¡abre tú el ranking!')}</p>`;
    const fila = f => `<div class="pp-rfila${f.yo ? ' pp-yo' : ''}"><i class="pp-p${Math.min(4, f.puesto)}">${f.puesto}</i><span>${esc(f.nombre || '')}</span><b>${miles(f.puntos)}</b></div>`;
    const fuera = d.yo && !d.lista.some(f => f.yo) ? `<div class="pp-rpuntos">…</div>${fila(d.yo)}` : '';
    return d.lista.map(fila).join('') + fuera
      + `<p class="pp-sub"><small>${d.yo ? '' : tr('Juega para salir aquí.') + ' '}${tr('{n} participantes · en {u}', { n: d.total, u: unidad })}</small></p>`;
  }
  const PESTANAS = [['premios', 'Premios'], ['pops', 'Más pops'], ['dano', 'Más daño al jefe']];
  const UNIDAD = { pops: 'pops hechos', dano: 'vida quitada al jefe' };
  function abre({ cuenta, raid = null, red }) {
    const ctx = { tr, icono: ppIcono, miles: PP_RAID_HUD.miles, ayudas: PP_RAID_HUD.ayudas, monton: ppMonton, esc: ppEsc };
    let pide = null;   // el ranking, una vez por ventana abierta
    const t = ppAbre(`<h2>${tr('Raid entre todos')}</h2>`, true);
    t.classList.add('pp-raid-premios');
    const tabs = document.createElement('div'); tabs.className = 'pp-tabs';
    const caja = document.createElement('div');
    t.append(tabs, caja, ppBoton(tr('¡A POR ELLOS!'), 'pp-btn', ppCierra));
    function premios() {
      const extra = Math.round(PP_CFG.raid.extraVaciada * 100);
      caja.className = '';
      caja.innerHTML = `<p class="pp-sub">${tr('Cada pop que haces y cada golpe al jefe suman.')}</p>
        <div class="pp-raid-tabla">${filas(PP_RAID_PREMIOS.paradas(cuenta, PP_CFG.raid), cuenta, ctx)}</div>
        <p class="pp-sub"><small>${tr('Si entre todos vaciáis el tablero: +{n} % de monedas', { n: extra })}</small></p>`;
      aTuSitio(caja.querySelector('.pp-raid-tabla'));
    }
    // la escalera se abre por donde vas: el escalón siguiente (o el más alto, si ya los tienes todos) en el centro
    function aTuSitio(tabla) {
      const f = tabla.querySelector('[data-estado="siguiente"]') || tabla.firstElementChild;
      if (f) tabla.scrollTop = Math.max(0, f.offsetTop - (tabla.clientHeight - f.offsetHeight) / 2);   // la tabla es el offsetParent de sus filas
    }
    async function ranking(k) {
      caja.className = 'pp-ranking';
      caja.innerHTML = `<p class="pp-sub">${tr('Cargando…')}</p>`;
      pide = pide || red.ranking(raid);
      const r = await pide;
      if (!caja.isConnected || tabs.dataset.k !== k) return;
      if (!r.ok || !r.datos || !r.datos[k]) { pide = null; caja.innerHTML = `<p class="pp-sub">${tr(r.error === 'sin_cuenta' ? 'El ranking necesita conexión.' : 'No se ha podido cargar. Prueba otra vez en un rato.')}</p>`; return; }
      caja.innerHTML = filasRanking(r.datos[k], tr(UNIDAD[k]), ctx);
    }
    function elige(k) {
      tabs.dataset.k = k;
      for (const b of tabs.children) b.classList.toggle('pp-on', b.dataset.k === k);
      if (k === 'premios') premios(); else ranking(k);
    }
    for (const [k, txt] of PESTANAS) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-tab'; b.dataset.k = k; b.textContent = tr(txt);
      b.onclick = () => { play('select'); elige(k); };
      tabs.appendChild(b);
    }
    elige('premios');
  }
  return Object.freeze({ abre, filas, filasRanking });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_VENTANA;
