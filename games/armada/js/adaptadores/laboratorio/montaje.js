// Fans of Armada · adaptador · el MONTAJE del laboratorio (tarea 903): el panel con las naves puestas (de los dos bandos) y, de la elegida,
// listas desplegables para su bando, casco, facción, capitán, el módulo de cada hueco, el arma de cada torre y si es diana. No guarda nada:
// pinta las piezas que le dan y avisa de cada cambio por las funciones de `al`.
//   AR.labMontaje.monta(contenedor, cfg, al)  →  { muestra(piezas, elegida, error, vistaLimpia), oculta() }
//   al = { anade(tipo: 'jugador' | 'enemigo' | 'diana'), elige(i), cambia(i, campo, valor), quita(i), duplica(i), vacia(), carga(id de
//   AR.montajes.IDS), limpia() (alterna la vista limpia y devuelve cómo queda), empieza(), salir() }
//   cambia: campo 'bando' | 'casco' | 'faccion' | 'capitan' | 'diana', o ['modulos', hueco] / ['armas', torre]; valor null = de serie o vacío
'use strict';
AR.labMontaje = (() => {
  const T = () => AR.TEXTOS.laboratorio;
  const NADA = '';   // el valor de la opción «de serie», «sin capitán» o «vacío» en las listas
  function el(etiqueta, clase, texto, datos) {
    const e = document.createElement(etiqueta);
    if (clase) e.className = clase;
    if (texto) e.textContent = tr(texto, datos);
    return e;
  }
  function boton(texto, pulsa, clase = '') {
    const b = el('button', `ar-boton ${clase}`, texto);
    b.type = 'button';
    b.addEventListener('click', pulsa);
    return b;
  }
  // una lista desplegable con su rótulo: opciones = [[valor, texto]], elegido = el valor que lleva
  function lista(rotulo, datos, opciones, elegido, alCambiar) {
    const caja = el('label', 'ar-lab-campo');
    caja.append(el('span', '', rotulo, datos));
    const s = document.createElement('select');
    for (const [valor, texto] of opciones) s.append(Object.assign(document.createElement('option'), { value: valor, textContent: tr(texto) }));
    s.value = elegido ?? NADA;
    s.addEventListener('change', () => alCambiar(s.value === NADA ? null : s.value));
    caja.append(s);
    return caja;
  }

  function monta(contenedor, cfg, al) {
    const panel = el('section', 'ar-lab-panel ar-lab-montaje');
    panel.hidden = true;
    contenedor.append(panel);
    const nombres = o => Object.entries(o).map(([id, x]) => [id, x.nombre]);
    // los campos de la nave elegida: bando, casco, facción, capitán, diana y, por cada hueco y cada torre de su casco, su módulo y su arma
    function campos(p, i) {
      const casco = cfg.cascos[p.casco];
      const cambia = campo => v => al.cambia(i, campo, v);
      const deSerie = (arma) => `${tr(T().deSerie)} (${tr(cfg.armas[arma].nombre)})`;
      const modulos = [[NADA, T().vacio], ...Object.entries(cfg.modulos).map(([id, m]) => [id, m.corto])];
      const diana = el('label', 'ar-lab-campo ar-lab-diana');
      const marca = Object.assign(document.createElement('input'), { type: 'checkbox', checked: Boolean(p.diana) });
      marca.addEventListener('change', () => al.cambia(i, 'diana', marca.checked));
      diana.append(marca, el('span', '', T().campos.diana));
      return [
        lista(T().campos.bando, null, Object.entries(T().bandos), p.bando, cambia('bando')),
        lista(T().campos.casco, null, nombres(cfg.cascos), p.casco, cambia('casco')),
        lista(T().campos.faccion, null, [[NADA, T().deSerie], ...Object.entries(T().facciones)], p.faccion, cambia('faccion')),
        lista(T().campos.capitan, null, [[NADA, T().sinCapitan], ...nombres(cfg.capitanes)], p.capitan, cambia('capitan')),
        ...(p.bando === 'enemigo' ? [diana] : []),
        ...Array.from({ length: casco.huecos ?? 0 }, (_, h) => lista(T().campos.hueco, { n: h + 1 }, modulos, p.modulos[h], cambia(['modulos', h]))),
        ...casco.torres.map((t, k) => lista(T().campos.torre, { n: k + 1 }, [[NADA, deSerie(t.arma)], ...nombres(cfg.armas)], p.armas[k], cambia(['armas', k]))),
      ];
    }
    // piezas: las del montaje ({ bando, casco, faccion, capitan, modulos, armas, diana, x, y, orientacion }); elegida: su índice o -1;
    // error: el de AR.laboratorio.combate si no se puede empezar, o null
    function muestra(piezas, elegida, error, vistaLimpia = false) {
      const naves = piezas.map((p, i) => {
        const b = boton(p.diana ? T().filaDiana : T().fila, () => al.elige(i), `ar-secundario ar-lab-nave ar-lab-${p.bando}`);
        b.textContent = tr(p.diana ? T().filaDiana : T().fila, { n: i + 1, c: tr(cfg.cascos[p.casco].nombre) });
        b.classList.toggle('ar-elegida', i === elegida);
        return b;
      });
      const anade = el('div', 'ar-fila');
      anade.append(...['jugador', 'enemigo', 'diana'].map(t => boton(T().anade[t], () => al.anade(t), 'ar-secundario')));
      const navesPuestas = el('div', 'ar-lab-naves');
      navesPuestas.append(...naves);
      const p = piezas[elegida];
      const editor = el('div', 'ar-lab-editor');
      if (p) {
        const acciones = el('div', 'ar-fila ar-lab-acciones');
        acciones.append(boton(T().duplicar, () => al.duplica(elegida), 'ar-secundario'), boton(T().quitar, () => al.quita(elegida), 'ar-secundario'));
        editor.append(...campos(p, elegida), acciones);
      }
      const hechos = lista(T().hecho, null, [[NADA, T().elegirHecho], ...AR.montajes.IDS.map(id => [id, T().hechos[id]])], NADA, id => { if (id) al.carga(id); });
      const vaciar = boton(T().vaciar, al.vacia, 'ar-secundario');
      vaciar.disabled = !piezas.length;
      const arriba = el('div', 'ar-lab-hechos');
      const limpia = boton(T().limpia, () => limpia.classList.toggle('ar-pulsado', al.limpia()), 'ar-secundario');
      limpia.classList.toggle('ar-pulsado', vistaLimpia);
      arriba.append(hechos, vaciar, limpia);
      const empezar = boton(T().empezar, al.empieza);
      empezar.disabled = Boolean(error);
      const abajo = el('div', 'ar-fila');
      abajo.append(boton(T().salir, al.salir, 'ar-secundario'), empezar);
      const aviso = error ? el('p', 'ar-lab-error', T().errores[error] || T().errores.otro, { e: error }) : null;
      panel.replaceChildren(...[el('h3', '', T().titulo), el('p', 'ar-lab-ayuda', T().ayuda), arriba, anade, navesPuestas, editor, aviso, abajo].filter(Boolean));
      panel.hidden = false;
    }
    return { muestra, oculta: () => { panel.hidden = true; } };
  }
  return Object.freeze({ monta });
})();
