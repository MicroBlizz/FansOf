// Fans of Rouflage · PEGAR EN MI ESCENARIO: la pestaña PEGATINAS del editor. Eliges una pegatina abajo y tocas el suelo o una pared para
// pegarla; con QUITAR, tocas una para despegarla. Las pegatinas como datos (ESC_PEG, cómo se guardan y se dibujan) están en
// comun/escenarios/escenario-pegatinas.js.
'use strict';

function pegToca(p) {
  const sala = escenarioSala(); sala.peg = sala.peg || [];
  const cerca = sala.peg.map((q, i) => [i, Math.hypot(q.x - p.x, q.y - p.y)]).filter(q => q[1] < ESC_PEG.LADO * 0.6).sort((a, b) => a[1] - b[1])[0];
  if (ESC_PEG.quitar) {
    if (!cerca) { play('deny'); return; }
    sala.peg.splice(cerca[0], 1); play('pop'); pegCambio(); return;
  }
  if (escTipoEn(escMundo(sala.id), p.x, p.y) === VACIO) { play('deny'); escAviso(tr('Pégala en el suelo o en una pared')); return; }
  if (sala.peg.length >= ESC_PEG.MAX) { play('deny'); escAviso(tr('Ya no caben más pegatinas: quita alguna')); return; }
  if (!ESC_PEG.sel || !pegTengo(ESC_PEG.sel)) { play('deny'); escAviso(tr('Elige una pegatina abajo')); return; }
  sala.peg.push({ n: ESC_PEG.sel, x: p.x, y: p.y, r: Math.round((Math.random() - 0.5) * 30) / 100 });
  play('pop'); MIESC.chispas.push(...Array.from({ length: 8 }, (_, i) => ({ x: p.x, y: p.y, vx: Math.cos(i) * 90, vy: Math.sin(i) * 90 - 60, vida: 0.5, r: 3.5, col: ['#ffcb3d', '#7ee04a', '#4f95f5', '#ff4b5c'][i % 4] })));
  pegCambio();
}
function pegCambio() { const s = escenarioSala(); s.ver = (s.ver || 0) + 1; MIESC.sucio = true; escGuarda(); escBandeja(); pegRefresca(); }
function preparaPeg() {
  if (E('esc-pegar')) return;
  const d = document.createElement('div'); d.id = 'esc-pegar'; d.hidden = true;
  d.innerHTML = '<div class="esc-cab"><span id="peg-cuenta"></span><span id="peg-pista"></span></div><div class="esc-tira" id="peg-tira"></div>';
  E('esc-pintar').after(d);
}
function pegRefresca() {
  preparaPeg();
  const sala = escenarioSala(), tira = E('peg-tira'), viejo = tira.scrollLeft; tira.innerHTML = '';
  E('peg-cuenta').textContent = tr('{n} de {t} pegadas', { n: (sala.peg || []).length, t: ESC_PEG.MAX });
  E('peg-pista').textContent = ESC_PEG.quitar ? tr('Toca una pegatina para despegarla') : tr('Elige una y toca donde va');
  // QUITAR, la primera
  const q = document.createElement('button'); q.type = 'button'; q.className = 'esc-carta peg-quitar' + (ESC_PEG.quitar ? ' activa' : '');
  q.innerHTML = '<i></i><small></small>'; ponIcono(q.firstChild, 'quitar'); q.lastChild.textContent = tr('QUITAR');
  q.onclick = () => { ESC_PEG.quitar = !ESC_PEG.quitar; play('select'); pegRefresca(); }; tira.appendChild(q);
  const mias = pegMias().flatMap(pq => pq.peg);
  if (!ESC_PEG.sel && mias[0]) ESC_PEG.sel = mias[0].n;
  for (const p of mias) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'esc-carta r-comun' + (!ESC_PEG.quitar && ESC_PEG.sel === p.n ? ' activa' : '');
    const im = document.createElement('img'); im.src = pegImagen(p.n, 120); im.alt = ''; im.width = im.height = 60; b.appendChild(im);
    b.onclick = () => { ESC_PEG.sel = p.n; ESC_PEG.quitar = false; play('tick'); pegRefresca(); };
    tira.appendChild(b);
  }
  const mas = document.createElement('button'); mas.type = 'button'; mas.className = 'esc-carta mas';
  mas.innerHTML = '<i></i><small></small>'; ponIcono(mas.firstChild, 'bolsa'); mas.lastChild.textContent = tr('CONSEGUIR MÁS');
  mas.onclick = () => { play('select'); escGuarda(); MIESC.abierto = false; cancelAnimationFrame(MIESC.raf); E('esc-burbuja').hidden = true; abreArmario('pegatinas', 'escenario'); };
  tira.appendChild(mas); tira.scrollLeft = viejo;
}
