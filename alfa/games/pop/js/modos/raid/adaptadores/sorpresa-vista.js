// Fans of Pop · RAID, la VENTANA DEL PREMIO de la burbuja sorpresa (adaptador de pantalla, tarea 626; boceto elegido por Pepins el 05-12-2026):
// marco arcoíris, la burbuja sorpresa arriba, una ruleta de ~1,3 s que pasa por los premios y para en el ganado, el premio en grande y «¡Bien!».
// · premio(indice, x, y): la llama el cobro (sorpresa-cobro.js) cuando el premio ya está pagado. Si llegan varias seguidas van EN COLA, una
//   ventana tras otra; si hay otra ventana delante o no se está en la raid (o el camino), espera a que haya sitio (como el premio de la raid).
// · Con «Ahorro de batería» la ruleta cambia la mitad de veces (cada 180 ms en vez de 90). Mientras haya ventana abierta o en cola, ocupada() es cierto: el consejo de Lola (raidSorpresa) lo pide consejos.js desde el bucle de pantalla.js, al cerrarse.
// · ocupada(): ¿hay una ventana abierta o más en la cola?
// · Sin DOM, para los tests: creaCola(), ruleta(indice, total, pasos) y texto(premio, tr).
// Lee de Pop: PP_CFG, PP_PANT, PP_CARAS, PP_AHORRO, PP_RAID_CERCA_TIPOS, PP_RAID_CAMINO, ppAbre, ppCierra, ppBoton, ppIcono, ppPintaCaraVariada, $pp, play, tr.
'use strict';
const PP_RAID_SORPRESA_VISTA = (() => {
  const RULETA_MS = 1300, PASO_MS = 90, HUECO_MS = 600, HUECOS = 300;
  const SITIOS = Object.freeze(['raid', 'mapa', 'titulo']);
  // la cola de premios por enseñar: mete los nuevos; siguiente() da el primero si no hay ninguno abierto (y lo marca abierto); cierra() lo suelta
  function creaCola() {
    const q = [];
    let abierta = false;
    return {
      mete: p => { q.push(p); },
      siguiente() { if (abierta || !q.length) return null; abierta = true; return q.shift(); },
      cierra() { abierta = false; },
      get abierta() { return abierta; }, get quedan() { return q.length; },
    };
  }
  // los índices que enseña la ruleta, uno por paso: van dando la vuelta por los premios y el último es el ganado
  function ruleta(indice, total, pasos) {
    return Array.from({ length: Math.max(1, pasos) }, (_, k) => (((indice - (pasos - 1 - k)) % total) + total) % total);
  }
  // cómo se dice cada premio: [una, varias]
  const TEXTOS = Object.freeze({
    monedas: ['{n} monedas', '{n} monedas'], toques: ['+{n} toques', '+{n} toques'], bomba: ['1 bomba', '{n} bombas'],
    martillo: ['1 martillo', '{n} martillos'], superbomba: ['1 superbomba', '{n} superbombas'], perlas: ['1 perla', '{n} perlas'],
    pegatina: ['Pegatina «Arcoíris de la raid»', 'Pegatina «Arcoíris de la raid»'],
  });
  function texto(p, tr) {
    const t = TEXTOS[p.tipo];
    return t ? tr(t[p.n === 1 ? 0 : 1], { n: p.n }) : '';
  }
  const ICONOS = Object.freeze({ monedas: 'i-moneda', perlas: 'i-perla', toques: 'i-mano', bomba: 'i-bomba', martillo: 'i-martillo', superbomba: 'i-superbomba' });

  /* ---------- la ventana ---------- */
  const cola = creaCola();
  let esperando = false;
  // ¿sigue a la vista la ventana del premio? (otra ventana puede haberla tapado: ppAbre reutiliza la misma tarjeta)
  const aLaVista = () => !$pp('#pp-modal').hidden && $pp('#pp-tarjeta').classList.contains('pp-raid-sorpresa');
  const premios = () => PP_CFG.raid.reglas2.sorpresa.premios;
  // la burbuja sorpresa de arriba, con el dibujo de cerca (cerca-tipos.js)
  function burbuja(lado) {
    const cv = document.createElement('canvas'), px = 2;
    cv.width = cv.height = lado * px; cv.style.width = cv.style.height = lado + 'px';
    const c = cv.getContext('2d'), T = PP_RAID_CERCA_TIPOS;
    c.scale(px, px);
    T.pinta(c, lado, T.SORPRESA, (cc, cx, cy, r) => ppPintaCaraVariada(cc, cx, cy, r, PP_CARAS.despierta[1], 1, 0, 1), () => {});
    return cv;
  }
  function gira(caja, p, alAcabar) {
    const paso = PASO_MS * PP_AHORRO.pasoParticulas(), lista = ruleta(p.indice, premios().length, Math.round(RULETA_MS / paso));
    let k = 0;
    const tic = setInterval(() => {
      if (!aLaVista()) { clearInterval(tic); return; }
      if (k < lista.length) { caja.textContent = texto(premios()[lista[k++]], tr); play('select'); return; }
      clearInterval(tic);
      alAcabar();
    }, paso);
  }
  function ventana(p) {
    const pr = premios()[p.indice];
    const t = ppAbre(`<div class="pp-raid-sorpresa-dib"></div><div class="pp-raid-sorpresa-ruleta">…</div><div class="pp-raid-sorpresa-premio"></div>`);
    t.classList.add('pp-raid-sorpresa');
    t.querySelector('.pp-raid-sorpresa-dib').appendChild(burbuja(84));
    const caja = t.querySelector('.pp-raid-sorpresa-ruleta'), grande = t.querySelector('.pp-raid-sorpresa-premio');
    t.appendChild(ppBoton(tr('¡Bien!'), 'pp-btn', () => { ppCierra(); cola.cierra(); intenta(); }));
    gira(caja, p, () => {
      caja.textContent = tr('¡Te ha tocado!');
      grande.innerHTML = (ICONOS[pr.tipo] ? ppIcono(ICONOS[pr.tipo], 40) : '') + `<span>${texto(pr, tr)}</span>`;
      play('ppPremio');
    });
  }
  // enseña el siguiente de la cola cuando haya sitio (sin otra ventana delante y en la raid o el camino); si tarda demasiado, se deja
  function intenta(quedan = HUECOS) {
    if (cola.abierta && !aLaVista()) cola.cierra();   // la taparon sin pulsar «¡Bien!»: no se queda la cola parada
    if (cola.abierta || !cola.quedan) return;
    if ($pp('#pp-modal').hidden && SITIOS.includes(PP_PANT.actual)) { ventana(cola.siguiente()); return; }
    if (esperando || quedan <= 0) return;
    esperando = true;
    setTimeout(() => { esperando = false; intenta(quedan - 1); }, HUECO_MS);
  }
  function premio(indice, x, y) {
    if (!premios()[indice]) return;
    cola.mete({ indice, x, y });
    intenta();
  }
  const ocupada = () => cola.abierta || cola.quedan > 0;
  return Object.freeze({ premio, ocupada, creaCola, ruleta, texto });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SORPRESA_VISTA;
