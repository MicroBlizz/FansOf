// Fans of Armada · adaptador · las TRAMPAS del laboratorio (tarea 903): un panel pequeño que abre el botón TRAMPAS de la barra del
// tiempo, con un interruptor por trampa y bando (escudo infinito, invencibles, recarga instantánea) y quién manda cada bando (piloto
// automático en las nuestras, IA en las enemigas). No guarda nada: pinta el estado que le dan y avisa de cada cambio.
//   AR.labTrampas.monta(contenedor, { cambia(bando, clave, si) })  →  { muestra(estado), alterna(), oculta() }
//   estado = { jugador: { escudo, invencible, recarga, ia }, enemigo: { … } }; clave = 'escudo' | 'invencible' | 'recarga' | 'ia'
'use strict';
AR.labTrampas = (() => {
  const CLAVES = ['escudo', 'invencible', 'recarga', 'ia'];
  function monta(contenedor, al) {
    const T = AR.TEXTOS.laboratorio.trampas;
    const panel = document.createElement('section');
    panel.className = 'ar-lab-panel ar-lab-trampas';
    panel.hidden = true;
    contenedor.append(panel);
    const botones = { jugador: {}, enemigo: {} };
    for (const bando of ['jugador', 'enemigo']) {
      const titulo = document.createElement('h4');
      titulo.textContent = tr(T[bando]);
      const fila = document.createElement('div');
      fila.className = 'ar-fila';
      for (const clave of CLAVES) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ar-boton ar-secundario';
        b.textContent = tr(clave === 'ia' ? T[bando === 'jugador' ? 'piloto' : 'ia'] : T[clave]);
        b.addEventListener('click', () => al.cambia(bando, clave, b.getAttribute('aria-pressed') !== 'true'));
        botones[bando][clave] = b;
        fila.append(b);
      }
      panel.append(titulo, fila);
    }
    function muestra(estado) {
      for (const bando of ['jugador', 'enemigo']) {
        for (const clave of CLAVES) {
          const si = Boolean(estado[bando][clave]);
          botones[bando][clave].setAttribute('aria-pressed', String(si));
          botones[bando][clave].classList.toggle('ar-pulsado', si);
        }
      }
    }
    return { muestra, alterna: () => { panel.hidden = !panel.hidden; }, oculta: () => { panel.hidden = true; } };
  }
  return Object.freeze({ monta, CLAVES });
})();
