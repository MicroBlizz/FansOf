// Fans Of · /gestion, CIUDAD (dominio): arreglos de texto para los rótulos de la ciudad. Puro.
'use strict';
CIUDAD.Texto = (() => {
  const alta = s => (s ? s[0].toUpperCase() + s.slice(1) : s);
  const corta = (s, n) => (s.length <= n ? s : s.slice(0, n).replace(/\s+\S*$/, '') + '…');
  // fuera identificadores internos y de quién es el mensaje
  const limpia = s => String(s || '').replace(/\(?cmsg_\w+\)?/g, '').replace(/^Cambios? pedidos?( por \w+)?\s*:\s*/i, '').replace(/\s+([.,:])/g, '$1').trim();
  const cuantos = (n, uno, varios) => n + ' ' + (n === 1 ? uno : varios);
  // hay hilos guardados como «cmsg_…» o como texto suelto: esos no llevan enlace
  const direccion = s => (/^https:\/\/\S+$/i.test(s) ? s : null);
  return { alta, corta, limpia, cuantos, direccion };
})();
