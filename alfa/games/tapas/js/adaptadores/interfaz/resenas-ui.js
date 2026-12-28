// Fans Of Tapas · adaptador · RESEÑAS: la pantalla de las dos pizarras. A la izquierda, los mejores bares de cada dificultad; a la derecha,
// la reseña de tu bar o, si aún no tiene nombre (o quieres cambiarlo), el nombre y los diez logos.
'use strict';
FT.creaResenas = (raiz, { ranking, logos, almacen }) => {
  const $ = id => raiz.querySelector('#ft-' + id), idioma = () => (IDIOMA.actual === 'es' ? 'es-ES' : 'en-US');
  const crea = (etiqueta, clase = '', texto = '') => Object.assign(document.createElement(etiqueta), { className: clase, textContent: texto });
  const caja = (clase, ...hijos) => { const d = crea('div', clase); d.append(...hijos); return d; };
  const boton = (texto, alPulsar, clase = '') => Object.assign(crea('button', clase, texto), { type: 'button', onclick: alPulsar });
  const logo = (n, nombre, clase) => Object.assign(crea('img', clase), { src: logos.de(n, nombre), alt: nombre });
  const decimal = n => Number(n).toLocaleString(idioma(), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const estrellas = n => caja('ft-estrellas', crea('span', '', '★'.repeat(n)), crea('span', 'ft-falta', '★'.repeat(5 - n)));
  const opinion = (nombre, nota, vez, usadas) => { const r = FT.resenaDe(nombre, nota, vez, usadas); return { ...r, autor: tr(r.autor), texto: '«' + tr(r.texto) + '»' }; };
  let nivel = 'facil', volver = () => {}, datos = null, turno = 0, borrador = null;

  // la corona del número uno, dibujada
  const corona = () => Object.assign(crea('img', 'ft-corona'), { alt: '', src: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 44"><path d="M6 36 2 8l17 13L32 2l13 19L62 8l-4 28Z" fill="#ffd23c" stroke="#8a5200" stroke-width="3" stroke-linejoin="round"/><path d="M7 37h50v6H7Z" fill="#e8a200" stroke="#8a5200" stroke-width="2"/><circle cx="32" cy="24" r="5" fill="#d3261c"/><circle cx="17" cy="28" r="3.5" fill="#2b6ca3"/><circle cx="47" cy="28" r="3.5" fill="#2b6ca3"/></svg>') });
  function fila(f, usadas) {
    const r = opinion(f.nombre, f.nota, f.puesto, usadas), primero = f.puesto === 1;
    const sello = primero ? caja('ft-trono', corona(), logo(f.logo, '', 'ft-sello')) : logo(f.logo, '', 'ft-sello');
    return caja('ft-fila' + (f.yo ? ' ft-yo' : '') + (f.puesto <= 3 ? ` ft-puesto-${f.puesto}` : ''),
      sello,
      caja('ft-datos',
        ...(primero ? [crea('em', '', tr('El rey de las tapas'))] : []),
        caja('ft-cabeza', crea('b', '', `${f.puesto}. ${f.nombre}`), crea('b', '', Number(f.puntos).toLocaleString(idioma()))),
        caja('ft-voto', estrellas(r.estrellas), crea('small', '', tr('{n} reseñas', { n: f.resenas }))),
        crea('i', '', r.texto)));
  }
  function pintaLista(aviso) {
    $('dificultades').replaceChildren(...FT.NIVELES.map(n => boton(tr(n.nombre), () => abre(n.id, volver), n.id === nivel ? 'ft-puesta' : '')));
    const usadas = new Set();   // en una pizarra no hay dos reseñas iguales
    if (aviso) return $('lista').replaceChildren(crea('p', '', aviso));
    return $('lista').replaceChildren(...(datos.lista.length ? datos.lista.map(f => fila(f, usadas)) : [crea('p', '', tr('Aún no hay ningún bar. Estrena tú la pizarra.'))]));
  }

  // ---- el nombre y el logo
  function formulario(error = '') {
    const bar = almacen.datos.bar;
    borrador = borrador || { nombre: bar ? bar.nombre : '', logo: bar ? bar.logo : 0 };
    const nombre = Object.assign(crea('input', 'ft-libre'), { type: 'text', maxLength: FT.BAR.maximo, value: borrador.nombre, placeholder: tr('Casa Manolo'), autocomplete: 'off' });
    nombre.setAttribute('aria-label', tr('¿Cómo se llama tu bar?'));
    nombre.oninput = () => { borrador.nombre = nombre.value; };
    const sellos = Array.from({ length: FT.BAR.logos }, (_, i) => {
      const b = boton('', () => { borrador.logo = i; sellos.forEach((s, k) => s.classList.toggle('ft-puesta', k === i)); }, 'ft-escoge' + (i === borrador.logo ? ' ft-puesta' : ''));
      b.append(logo(i, '', ''));
      b.setAttribute('aria-label', tr('Logo {n}', { n: i + 1 }));
      return b;
    });
    const guardar = boton(tr('Abrir mi bar'), async () => {
      const limpio = FT.nombreDeBar(borrador.nombre);
      if (!limpio) return formulario(tr('Pon al menos 3 letras.'));
      guardar.disabled = true;
      const mio = turno;   // si mientras tanto se cierra o se cambia de pizarra, no se vuelve a abrir nada
      try { await ranking.ponBar(limpio, borrador.logo); } catch (e) {
        console.warn('Tapas: no se guarda el bar', e);
        if (mio !== turno) return null;
        return formulario(/nombre_no_vale/.test(String(e && e.message)) ? tr('Ese nombre no vale. Prueba con otro.') : tr('No se ha podido guardar. Prueba otra vez.'));
      }
      borrador = null;
      return mio === turno ? abre(nivel, volver) : null;
    });
    $('mititulo').textContent = tr('¿Cómo se llama tu bar?');
    $('mibar').replaceChildren(nombre, caja('ft-sellos', ...sellos), crea('p', 'ft-error', error), guardar);
  }
  function resena() {
    const bar = almacen.datos.bar, yo = datos && datos.yo;
    $('mititulo').textContent = tr('Reseña de tu bar');
    const cambiar = boton(tr('Cambiar mi bar'), () => formulario(), 'ft-cambia');
    const cabeza = caja('ft-mio', logo(bar.logo, bar.nombre, 'ft-grande'));
    if (!yo) return $('mibar').replaceChildren(cabeza, crea('p', '', tr('Acaba una canción en esta dificultad y llegará tu primera reseña.')), cambiar);
    const r = FT.cl(Math.round(yo.nota), 2, 5);
    cabeza.append(caja('', crea('strong', '', decimal(yo.nota)), estrellas(r), crea('small', '', tr('{n} reseñas', { n: yo.resenas }))));
    const mias = new Set(), dos = [0, 1].map(i => opinion(bar.nombre, yo.nota, i, mias)).map(o => caja('ft-fila', caja('ft-datos', caja('ft-cabeza', crea('b', '', o.autor), estrellas(o.estrellas)), crea('i', '', o.texto))));
    $('mibar').replaceChildren(cabeza, caja('ft-libre ft-opiniones', ...dos), cambiar);
  }

  async function abre(id, alVolver) {
    nivel = id; volver = alVolver; datos = null;
    const mio = ++turno;
    $('resenas').hidden = false;
    $('cerrar').onclick = () => { turno++; borrador = null; $('resenas').hidden = true; volver(); };
    await logos.listo;
    if (!ranking.activa) { $('mititulo').textContent = tr('Reseña de tu bar'); $('mibar').replaceChildren(); return pintaLista(tr('No hay conexión con la pizarra.')); }
    pintaLista(tr('Borrando la pizarra...'));
    $('mititulo').textContent = tr('Reseña de tu bar'); $('mibar').replaceChildren();
    try { datos = await ranking.pizarra(id); } catch (e) {
      console.warn('Tapas: no se carga la pizarra', e);
      if (mio === turno) pintaLista(tr('No hay conexión con la pizarra.'));
      return null;
    }
    if (mio !== turno) return null;
    pintaLista();
    return almacen.datos.bar ? resena() : formulario();
  }
  return { abre };
};
