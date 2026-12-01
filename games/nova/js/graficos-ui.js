// Fans of Nova · FILA «GRÁFICOS» de las Opciones (adaptador, flag nova-3d, ADR 255): un botón que alterna 2D y 3D y se guarda como preferencia (graficos.js). Solo con el flag abierto.
// Si el aparato no da para el 3D la fila sale desactivada y dice por qué; si va sobrado enseña la marca RECOMENDADO (nunca se activa sola). El criterio es NV.Grafico.
'use strict';
// Por qué no da para 3D (el motivo de NV.Grafico.daPara3d)
const NV_GRAF_MOTIVO = {
  memoria: 'Tu aparato no da para el 3D: le falta memoria.',
  nucleos: 'Tu aparato no da para el 3D: tiene pocos núcleos.',
  fps: 'Tu aparato no da para el 3D: en 2D ya va justo de fps.'
};
// La fila de Opciones, o null si el flag está cerrado
function nvFilaGraficos() {
  if (!nvGrafOfrece()) return null;
  const da = nvGrafDa3d(), reco = NV.Grafico.recomendado(nvGrafInfo());
  const b = nvEl('btn-ghost ol nv-graf', '', 'button'), pinta = () => { b.textContent = da.ok && NVG.modo === '3d' ? '3D' : '2D'; };
  pinta();
  b.disabled = !da.ok;
  b.onclick = () => { nvGrafPon(NVG.modo === '3d' ? '2d' : '3d'); pinta(); };
  const txt = !da.ok ? tr(NV_GRAF_MOTIVO[da.motivo]) : reco ? tr('Tu aparato va sobrado: el 3D te irá bien.') : tr('El 3D dibuja la partida en lonchas, con cámara fija o de cola. Pide más al aparato.');
  const fila = OPCIONES.fila(tr('Gráficos'), txt, b);
  if (reco) fila.querySelector('b').appendChild(nvEl('nv-reco', tr('RECOMENDADO'), 'span'));
  return fila;
}
